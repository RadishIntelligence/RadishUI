import { interactionPolicy } from './interaction-policy.mjs';

try {
  interactionPolicy(process.platform, process.env);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
