window.__ModuleLoader__.load({
	id: "@zfgcta/dsh-global-prompt",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		let react_jsx_runtime = require("react/jsx-runtime");
		//#region src/client/api.ts
		const ENDPOINT = "/api/global-prompt";
		async function request(method, body) {
			const response = await fetch(ENDPOINT, {
				method,
				headers: body === void 0 ? void 0 : { "content-type": "application/json" },
				body: body === void 0 ? void 0 : JSON.stringify(body)
			});
			let payload = null;
			try {
				payload = await response.json();
			} catch {}
			if (!response.ok) {
				const message = payload?.error ?? `HTTP ${response.status}`;
				throw new Error(message);
			}
			return payload;
		}
		function createHttpApi() {
			return {
				async load() {
					return await request("GET");
				},
				async save(content) {
					await request("PUT", { content });
				}
			};
		}
		//#endregion
		//#region \0dsh-css:D:\Documents\Projects\usableProjects\github_use\dsh-global-prompt\src\client\GlobalPromptEditor.module.css.mjs
		const css = ".QYGFvq_section{max-width:720px;color:var(--dsw-alias-label-primary);flex-direction:column;gap:12px;display:flex}.QYGFvq_title{color:var(--dsw-alias-label-primary);margin:0;font-size:16px;font-weight:500;line-height:24px}.QYGFvq_intro{color:var(--dsw-alias-label-tertiary);margin:0;font-size:14px;line-height:22px}.QYGFvq_card{border:1px solid var(--dsw-alias-border-l2);border-radius:12px;flex-direction:column;gap:10px;margin-top:12px;padding:12px 14px;display:flex}.QYGFvq_editorHead{justify-content:space-between;align-items:baseline;gap:10px;display:flex}.QYGFvq_editorName{color:var(--dsw-alias-label-primary);font-size:14px;font-weight:500;line-height:22px}.QYGFvq_editorPath{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px;font-family:var(--ds-font-family-code);text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.QYGFvq_editor{box-sizing:border-box;resize:vertical;border:none;background:transparent;width:100%;height:48vh;min-height:320px;color:var(--dsw-alias-label-primary);font-family:var(--ds-font-family-code);border-radius:0;padding:4px 0;font-size:13px;line-height:20px;text-shadow:0 0 1px rgba(0,0,0,.38),0 1px 2px rgba(0,0,0,.30)}.QYGFvq_editor:focus{border-color:var(--dsw-alias-brand-primary);outline:none}.QYGFvq_editor::placeholder{color:var(--dsw-alias-label-dimmed)}.QYGFvq_meta{color:var(--dsw-alias-label-tertiary);align-items:center;gap:12px;font-size:12px;line-height:18px;display:flex}.QYGFvq_dirtyHint{color:var(--dsw-alias-state-warn-label)}.QYGFvq_actions{align-items:center;gap:10px;display:flex}.QYGFvq_saved{color:var(--dsw-alias-state-success-primary);margin:0;font-size:12px;line-height:18px}.QYGFvq_error{color:var(--dsw-alias-state-error-primary);margin:0;font-size:12px;line-height:18px}.QYGFvq_notice{color:var(--dsw-alias-state-warn-label);margin:0;font-size:12px;line-height:18px}";
		const tagId = "@zfgcta/dsh-global-prompt/GlobalPromptEditor.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@zfgcta/dsh-global-prompt";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var GlobalPromptEditor_module_css_default = {
			"actions": "QYGFvq_actions",
			"saved": "QYGFvq_saved",
			"error": "QYGFvq_error",
			"intro": "QYGFvq_intro",
			"notice": "QYGFvq_notice",
			"editorHead": "QYGFvq_editorHead",
			"editorPath": "QYGFvq_editorPath",
			"card": "QYGFvq_card",
			"section": "QYGFvq_section",
			"title": "QYGFvq_title",
			"editor": "QYGFvq_editor",
			"meta": "QYGFvq_meta",
			"editorName": "QYGFvq_editorName",
			"dirtyHint": "QYGFvq_dirtyHint"
		};
		//#endregion
		//#region src/client/GlobalPromptEditor.tsx
		/**
		* 全局指令设置页编辑器 (seam 2): 一个自包含的编辑器组件。
		* 通过注入的 `api` 读写用户全局指令文件。视觉遵循设置面板设计语言:
		* 14/22 正文、12/18 说明文字、胶囊按钮、`border-l2` 细线, 颜色只经
		* `--dsw-alias-*` token (随明暗主题)。
		*/
		function GlobalPromptEditor({ api }) {
			const [phase, setPhase] = (0, react.useState)("loading");
			const [loadError, setLoadError] = (0, react.useState)("");
			const [draft, setDraft] = (0, react.useState)("");
			const [savedContent, setSavedContent] = (0, react.useState)("");
			const [displayPath, setDisplayPath] = (0, react.useState)("");
			const [fileExists, setFileExists] = (0, react.useState)(true);
			const [saving, setSaving] = (0, react.useState)(false);
			const [saveError, setSaveError] = (0, react.useState)("");
			const [saved, setSaved] = (0, react.useState)(false);
			const dirty = draft !== savedContent;
			const load = (0, react.useCallback)(async () => {
				setPhase("loading");
				setLoadError("");
				setSaveError("");
				setSaved(false);
				try {
					const result = await api.load();
					setDraft(result.content);
					setSavedContent(result.content);
					setDisplayPath(result.displayPath);
					setFileExists(result.exists);
					setPhase("ready");
				} catch (error) {
					setLoadError(error instanceof Error ? error.message : String(error));
					setPhase("failed");
				}
			}, [api]);
			(0, react.useEffect)(() => {
				load();
			}, [load]);
			(0, react.useEffect)(() => {
				if (!dirty) return;
				const listener = (event) => {
					event.preventDefault();
				};
				window.addEventListener("beforeunload", listener);
				return () => window.removeEventListener("beforeunload", listener);
			}, [dirty]);
			const handleSave = async () => {
				setSaving(true);
				setSaveError("");
				setSaved(false);
				try {
					await api.save(draft);
					setSavedContent(draft);
					setSaved(true);
				} catch (error) {
					setSaveError(error instanceof Error ? error.message : String(error));
				} finally {
					setSaving(false);
				}
			};
			if (phase === "loading") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: GlobalPromptEditor_module_css_default.section,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					role: "status",
					className: GlobalPromptEditor_module_css_default.intro,
					children: "加载中…"
				})
			});
			if (phase === "failed") return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: GlobalPromptEditor_module_css_default.section,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					role: "alert",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
						className: GlobalPromptEditor_module_css_default.error,
						children: ["加载失败: ", loadError]
					})
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: GlobalPromptEditor_module_css_default.actions,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						variant: "outline",
						onClick: () => {
							load();
						},
						children: "重试"
					})
				})]
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: GlobalPromptEditor_module_css_default.section,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h1", {
					className: GlobalPromptEditor_module_css_default.title,
					children: "全局指令"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: GlobalPromptEditor_module_css_default.intro,
					children: "编辑所有会话共享的全局指令文件。新会话立即生效; 已打开会话在其下一次文件操作时刷新。"
				})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: GlobalPromptEditor_module_css_default.card,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: GlobalPromptEditor_module_css_default.editorHead,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: GlobalPromptEditor_module_css_default.editorName,
								children: "AGENTS.md"
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: GlobalPromptEditor_module_css_default.editorPath,
								children: displayPath
							})]
						}),
						!fileExists && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: GlobalPromptEditor_module_css_default.notice,
							children: "文件不存在, 保存时将创建"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
							className: GlobalPromptEditor_module_css_default.editor,
							"aria-label": "全局指令内容",
							value: draft,
							onChange: (event) => {
								setDraft(event.target.value);
								setSaved(false);
							},
							placeholder: "输入适用于所有会话的全局指令, 例如编码规范、回复语言要求…"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: GlobalPromptEditor_module_css_default.meta,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: ["字符数: ", draft.length] }), dirty && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: GlobalPromptEditor_module_css_default.dirtyHint,
								children: "有未保存修改"
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: GlobalPromptEditor_module_css_default.actions,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									variant: "primary",
									disabled: !dirty || saving,
									onClick: () => {
										handleSave();
									},
									children: saving ? "保存中…" : "保存"
								}),
								saved && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									role: "status",
									className: GlobalPromptEditor_module_css_default.saved,
									children: "已保存"
								}),
								saveError !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									role: "alert",
									className: GlobalPromptEditor_module_css_default.error,
									children: ["保存失败: ", saveError]
								})
							]
						})
					]
				})]
			});
		}
		//#endregion
		//#region src/client/index.tsx
		/**
		* dsh-global-prompt client half: registers the 全局指令 settings section.
		* Loaded by the shell's __ModuleLoader__ (bundle wrapped by tsdown); the
		* settings.section slot declaration is owned by the shipped ui-settings plugin,
		* and `slots.inject` defers registration until that declaration exists.
		*/
		const name = "global-prompt";
		const inject = ["slots"];
		const httpApi = createHttpApi();
		function GlobalPromptSection() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(GlobalPromptEditor, { api: httpApi });
		}
		function apply(ctx) {
			ctx.slots.inject("settings.section", () => ctx.slots.register({
				name: "settings.section",
				id: "global-prompt",
				order: 10,
				label: () => "全局指令"
			}, GlobalPromptSection));
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		exports.name = name;
		return module.exports;
	}
});
