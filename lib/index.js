import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join, sep } from "node:path";
//#region src/store.ts
/**
* 用户全局指令文件存储 (seam 1): 对 `$DSH_HOME/AGENTS.md` 的读写语义。
* 该文件本身是唯一真源; 设置页与外部编辑读写同一份文件。
*/
/** The instructions file is always `<dshHome>/AGENTS.md`. */
function globalInstructionsPath(dshHome) {
	return join(dshHome, "AGENTS.md");
}
/** Resolve the harness home: explicit value, then DSH_HOME, then ~/.dsh. */
function resolveDshHome(explicit) {
	const raw = explicit || process.env.DSH_HOME || "~/.dsh";
	const home = homedir();
	if (raw === "~") return home;
	if (raw.startsWith("~/")) return join(home, raw.slice(2));
	if (raw.startsWith("~\\")) return join(home, raw.slice(2));
	return raw;
}
/** Read the user-global instructions file; a missing file is a confirmed absence. */
async function readGlobalInstructions(dshHome) {
	const path = globalInstructionsPath(dshHome);
	try {
		return {
			exists: true,
			content: await readFile(path, "utf8"),
			path,
			displayPath: displayPathOf(path)
		};
	} catch (error) {
		if (error.code !== "ENOENT") throw error;
		return {
			exists: false,
			content: "",
			path,
			displayPath: displayPathOf(path)
		};
	}
}
/** `~`-prefixed, `/`-separated form of a path under the OS home; the absolute path otherwise. */
function displayPathOf(path) {
	const home = homedir();
	const normalized = path.split(sep).join("/");
	const homeNormalized = home.split(sep).join("/");
	const lower = path.toLowerCase();
	const homeLower = home.toLowerCase();
	if (lower === homeLower || lower.startsWith(homeLower + sep.toLowerCase())) return "~" + normalized.slice(homeNormalized.length);
	return path;
}
/** Write the user-global instructions file, creating missing directories and the file. */
async function writeGlobalInstructions(dshHome, content) {
	const path = globalInstructionsPath(dshHome);
	await mkdir(dshHome, { recursive: true });
	await writeFile(path, content, "utf8");
}
//#endregion
//#region src/index.ts
const name = "global-prompt";
const inject = ["webServer"];
/** Same cap as the harness's per-source instruction limit: 1 MiB. */
const MAX_CONTENT_BYTES = 1048576;
var HttpError = class extends Error {
	status;
	constructor(status, message) {
		super(message);
		this.status = status;
	}
};
function isLoopback(req) {
	const address = req.socket.remoteAddress ?? "";
	return address === "127.0.0.1" || address === "::1" || address === "::ffff:127.0.0.1";
}
function sendJson(res, status, payload) {
	res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
	res.end(JSON.stringify(payload));
}
async function readJsonBody(req) {
	const chunks = [];
	let total = 0;
	for await (const chunk of req) {
		const buffer = chunk;
		total += buffer.length;
		if (total > MAX_CONTENT_BYTES) throw new HttpError(413, `请求体超过 ${MAX_CONTENT_BYTES} 字节上限`);
		chunks.push(buffer);
	}
	if (chunks.length === 0) return null;
	try {
		return JSON.parse(Buffer.concat(chunks).toString("utf8"));
	} catch {
		throw new HttpError(400, "请求体不是合法的 JSON");
	}
}
function apply(ctx) {
	const dshHome = resolveDshHome(void 0);
	ctx.effect(() => ctx.webServer.register({
		kind: "exact",
		path: "/api/global-prompt",
		handler: async (req, res) => {
			try {
				if (!isLoopback(req)) {
					sendJson(res, 403, { error: "该接口仅允许本机回环访问" });
					return;
				}
				if (req.method === "GET") {
					const snapshot = await readGlobalInstructions(dshHome);
					sendJson(res, 200, {
						exists: snapshot.exists,
						content: snapshot.content,
						displayPath: snapshot.displayPath
					});
					return;
				}
				if (req.method === "PUT") {
					const payload = await readJsonBody(req);
					if (typeof payload !== "object" || payload === null || typeof payload.content !== "string") {
						sendJson(res, 400, { error: "请求体需要 { \"content\": string }" });
						return;
					}
					await writeGlobalInstructions(dshHome, payload.content);
					sendJson(res, 200, { ok: true });
					return;
				}
				sendJson(res, 405, { error: `不支持的请求方法 ${req.method ?? ""}` });
			} catch (error) {
				const message = error instanceof Error ? error.message : String(error);
				if (error instanceof HttpError) {
					sendJson(res, error.status, { error: message });
					return;
				}
				ctx.logger.warn("global-prompt: %s", message);
				if (!res.headersSent) sendJson(res, 500, { error: message });
			}
		}
	}), "global-prompt: http route");
}
//#endregion
export { apply, inject, name };
