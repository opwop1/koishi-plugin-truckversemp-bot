export declare function escapeHtml(value: any): string;
export declare function escapeMarkdown(value: any): string;
/**
 * 把插件自己生成的纯文本转换成 QQ 官方 Markdown。
 * 第一行作为标题，`【...】` 作为小节标题；正文中的 Markdown 特殊字符会被转义，
 * 避免玩家昵称 / 公告内容破坏排版。
 */
export declare function toQQMarkdown(text: string): string;
export declare function chunkTextByLines(text: string, maxChars: number): string[];
/** 用于规则正文的极简 Markdown → 安全 HTML（仅支持标题、粗体、列表、段落）。 */
export declare function markdownToSafeHtml(markdown: string): string;
