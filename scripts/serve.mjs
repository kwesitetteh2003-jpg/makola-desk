#!/usr/bin/env node
/**
 * Serve Makola Desk and Ama Serwaa Pepper Stall on two local origins.
 * Different host names keep the runtime's local key cookie from crossing sites.
 */
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const serve = path.join(root, "vendor/agentify-website/scripts/serve_site.mjs");

const children = [
  spawn(process.execPath, [serve, path.join(root, "sites/makola-desk"), "--port", "8080", "--open-as", "127.0.0.1"], { stdio: "inherit" }),
  spawn(process.execPath, [serve, path.join(root, "sites/ama-pepper-stall"), "--port", "8081", "--open-as", "localhost"], { stdio: "inherit" }),
  spawn(process.execPath, [serve, path.join(root, "sites/kojo-tomato-stall"), "--host", "::1", "--port", "8082", "--open-as", "[::1]"], { stdio: "inherit" }),
  spawn(process.execPath, [serve, path.join(root, "sites/adwoa-grain-stall"), "--host", "::1", "--port", "8083", "--open-as", "[::1]"], { stdio: "inherit" }),
  spawn(process.execPath, [serve, path.join(root, "sites/efua-fish-stall"), "--port", "8084", "--open-as", "localhost"], { stdio: "inherit" }),
  spawn(process.execPath, [serve, path.join(root, "sites/abena-leaf-stall"), "--host", "::1", "--port", "8085", "--open-as", "[::1]"], { stdio: "inherit" }),
];

console.log("Makola Desk: http://127.0.0.1:8080/");
console.log("Ama Serwaa Pepper Stall: http://localhost:8081/");
console.log("Kojo Mensah Tomato Stall: http://[::1]:8082/");
console.log("Adwoa Grain Stall: http://[::1]:8083/");
console.log("Efua's Fish Stall: http://localhost:8084/");
console.log("Abena Leaf Stall: http://[::1]:8085/");

function stop() {
  for (const child of children) {
    child.kill("SIGTERM");
  }
}

process.on("SIGINT", stop);
process.on("SIGTERM", stop);
for (const child of children) {
  child.on("exit", (code) => {
    if (code) {
      process.exitCode = code;
    }
  });
}
