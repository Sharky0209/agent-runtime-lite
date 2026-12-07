#!/usr/bin/env node
import {readFileSync} from 'node:fs';
import {Runtime, runFlow, previewFlow, ChatContinuationGuard} from '../src/runtime.mjs';

const parsed = {_: []};
for (let n = 2; n < process.argv.length; n++) {
  const value = process.argv[n];
  if (!value.startsWith('--')) {parsed._.push(value); continue;}
  const name = value.slice(2);
  const next = process.argv[n + 1];
  if (!next || next.startsWith('--')) parsed[name] = true;
  else {parsed[name] = next; n++;}
}
const arg = (key) => {
  if (!parsed[key] || parsed[key] === true) throw Error('MISSING --' + key);
  return parsed[key];
};
const json = (value) => JSON.parse(value.replace(/^\uFEFF/, ''));
const commandInput = () => {
  if (parsed.command && parsed['command-file']) throw Error('ONLY_ONE_COMMAND_SOURCE');
  if (parsed['command-file']) return json(readFileSync(arg('command-file'), 'utf8'));
  return json(arg('command'));
};
const gateNames = () => {
  if (parsed.gate && parsed.gates) throw Error('ONLY_ONE_GATE_SOURCE');
  return parsed.gate ? [arg('gate')] : parsed.gates ? json(arg('gates')) : [];
};
const root = typeof parsed.root === 'string' ? parsed.root : process.cwd();
const runtime = new Runtime(root);
const chat = new ChatContinuationGuard(root);
const chatKeys = () => ({taskId:arg('task'),conversationId:arg('conversation'),turnId:arg('turn')});
const command = parsed._[0];
const routes = {
  accept: () => runtime.accept({key: arg('key'), title: arg('title'), goal: parsed.goal || ''}),
  submit: () => runtime.submit({
    taskId: arg('task'), key: arg('key'), command: commandInput(),
    resources: parsed.resources ? json(parsed.resources) : [],
    dependsOn: parsed['depends-on'] ? json(arg('depends-on')) : [],
    fileCheck: parsed['file-check'] ? json(arg('file-check')) : null,
    gates: gateNames(),
    readOnly: parsed['read-only'] === true,
    resume: parsed.resume || 'manual',
    maxRestarts: Number(parsed.restarts || 0),
    timeoutMs: Number(parsed.timeout || 0),
    completionMode: parsed['completion-mode'] || 'attested'
  }),
  start: () => runtime.start({jobId: arg('job')}),
  'run-ready': () => runtime.runReady({taskId: arg('task')}),
  advance: () => runtime.advance({taskId: arg('task')}),
  drive: () => runtime.drive({taskId: arg('task'),
    waitMs: parsed['wait-ms'] ? Number(arg('wait-ms')) : 10000,
    pollMs: parsed['poll-ms'] ? Number(arg('poll-ms')) : 100}),
  flow: () => runFlow(runtime, json(readFileSync(arg('flow-file'), 'utf8')),
    {waitMs: parsed['wait-ms'] ? Number(arg('wait-ms')) : 10000,
      pollMs: parsed['poll-ms'] ? Number(arg('poll-ms')) : 100}),
  'flow-check': () => previewFlow(runtime, json(readFileSync(arg('flow-file'), 'utf8'))),
  plan: () => runtime.plan({taskId: arg('task')}),
  retry: () => runtime.retry({jobId: arg('job')}),
  recover: () => runtime.recover(),
  status: () => runtime.status({taskId: parsed.task, jobId: parsed.job}),
  doctor: () => runtime.diagnose(),
  'chat-watch': () => chat.watch({...chatKeys(),
    continuationMessage:readFileSync(arg('message-file'),'utf8'),
    stallMs:parsed['stall-ms'] ? Number(arg('stall-ms')) : 120000,
    maxContinuationsPerTask:parsed['max-continuations'] ? Number(arg('max-continuations')) : 2}),
  'chat-observe': () => chat.observe({...chatKeys(),
    sequence:Number(arg('sequence')),status:arg('state'),progressKey:parsed['progress-key'] || null}),
  'chat-plan': () => chat.plan(chatKeys()),
  checkpoint: () => runtime.checkpoint({taskId: arg('task'), step: arg('step'), note: parsed.note || ''}),
  'op-begin': () => runtime.beginOperation({jobId: arg('job'), key: arg('key')}),
  'op-confirm': () => runtime.settleOperation({jobId: arg('job'), key: arg('key'), outcome:'confirmed', evidence:arg('evidence')}),
  'op-abort': () => runtime.settleOperation({jobId: arg('job'), key: arg('key'), outcome:'aborted', evidence:arg('evidence')}),
  gate: () => runtime.passGate({jobId: arg('job'), name: arg('name'), evidence: arg('evidence')}),
  'verify-file': () => runtime.verifyFile({jobId: arg('job')}),
  complete: () => runtime.complete({jobId: arg('job')})
};
const usage = `Agent Runtime Lite
Usage: arl <command> [options]

Commands: accept, submit, start, plan, run-ready, advance, drive, flow, flow-check, status, checkpoint, op-begin,
          op-confirm, op-abort, gate, verify-file, complete, retry, recover, doctor, demo,
          chat-watch, chat-observe, chat-plan

Global:   --root <directory>  Select a local state directory
Doctor:   arl doctor --root ./state  (read-only, share-safe counts)
Chat:     arl chat-watch --task TASK --conversation CID --turn TURN --message-file continue.txt
          arl chat-observe --task TASK --conversation CID --turn TURN --sequence 1 --state active
          arl chat-plan --task TASK --conversation CID --turn TURN (read-only)
          For actual continuation import ChatContinuationGuard with a verified adapter;
          the CLI never sends a ChatGPT message.
Demo:     arl demo  Run a disposable real-file handoff and verification
          --help, help        Print this help
          --version, version  Print installed version

Submit:   --task <id> --key <name>
          --command <JSON>  OR  --command-file <JSON file>
          --gate <name>     OR  --gates <JSON array>
          --resources <JSON array>  (optional)
          --depends-on <JSON array of preceding job keys>  (optional)
          --file-check <JSON>  e.g. {"path":"report.json","jsonFields":{"ok":true}}
          --completion-mode attested|exit_only  (default: attested)
          Default: caller must pass --name caller_attestation with evidence
          exit_only: explicit, unverified process-exit semantics (no --gate)

Readback: arl verify-file --root ./demo --job JOB_ID
          Checks real local JSON content for a declared --file-check gate.

One-step: arl flow --root ./demo --flow-file ./workflow.json
          Reuse named jobs on repeat invocation; drives local checks.
          Add --require-completed to flow, drive or advance for automation:
          exit 0 = task completed, 2 = incomplete, 1 = command error.
Preflight: arl flow-check --root ./demo --flow-file ./workflow.json
          Validate every step and existing job contract without writing state or launching jobs.
Driver:   arl drive --root ./demo --task TASK_ID --wait-ms 10000
          Advances only local-file-checked jobs; manual gates still wait.
          arl advance --root ./demo --task TASK_ID  (single pass)
Workflow: arl plan --root ./demo --task TASK_ID   (read-only readiness + nextAction)
          arl run-ready --root ./demo --task TASK_ID
          Start queued jobs whose predecessors completed; repeat after evidence.

Example:  arl accept --root ./demo --key hello --title Hello
Docs:     https://github.com/Sharky0209/agent-runtime-lite`;
try {
  if (parsed.help === true || command === 'help') console.log(usage);
  else if (command === 'demo') {
    const {runDemo} = await import('../src/demo.mjs');
    await runDemo();
  } else if (parsed.version === true || command === 'version') {
    console.log(JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version);
  } else {
    if (!routes[command]) throw Error('UNKNOWN_COMMAND: ' + String(command) + '\n' + usage);
    const strict = parsed['require-completed'] !== undefined;
    if (strict && (parsed['require-completed'] !== true ||
      !['flow','drive','advance'].includes(command))) throw Error('REQUIRE_COMPLETED_INVALID');
    const result = await routes[command]();
    console.log(JSON.stringify(result, null, 2));
    if (strict && result.taskState !== 'completed') process.exitCode = 2;
  }
} catch (error) {
  console.error(JSON.stringify({error: error.message}));
  process.exitCode = 1;
}
