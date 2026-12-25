# @shadcn-nsh/theme

主题的契约与运行时。真源是 `themes/<id>/index.ts`：`nsh-gallery` 写完整 `base`，其余用 `defineTheme()` 稀疏覆写。五套核心主题与风格预设的名单在 `themes/index.ts`，两级的承诺见 [`docs/theme.md`](../../docs/theme.md#核心主题与风格预设)。`themes/native` 的 `nativeTheme()` 按 `platform.os` 选择平台主题。

`bun run theme:build` 单向导出 `theme.json` 与 `DESIGN.md`（生成，不手改）。运行时读 `theme.ts`：`colors` / `tints` / `chart` / `alpha`、`shape` / `rounded` / `cornerCurve`、`resolveSurface()`、`feedback`、`motion`、尺寸读取器（`control`、`metrics`、`font`、`iconSize`、`controlHeight`、`stroke`），以及 `selectTheme` / `currentTheme` / `activeSpec`。

| 文件                                          | 作用                                                                                                                                   |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `spec.ts`                                     | 主题的类型（`ThemeSpec` 与它的各层）                                                                                                   |
| `schema.ts`                                   | `defineTheme()`（合并、校验）与 `compileNshTheme()`                                                                                    |
| `theme.ts`                                    | 只做出口的强类型读取                                                                                                                   |
| `runtime/`                                    | 各节实现：`state`、`colors`、`metrics`、`surfaces`、`motion`、`feedback`、`controls`、`layers`、`fixed-colors`（各主题固定不变的颜色） |
| `themes/<id>/index.ts`                        | 主题真源                                                                                                                               |
| `merge-spec.ts`                               | 唯一的稀疏合并（`defineTheme` 与 `expandParadigm` 共用）                                                                               |
| `materials.ts` / `effects.ts` / `paradigm.ts` | 材质、WGSL、L1 轴                                                                                                                      |
| `seeds.ts`                                    | L1 连续旋钮（`radius`、`controlHeight`、`duration`）的派生                                                                             |

契约与作者命令见 [`docs/theme.md`](../../docs/theme.md)。解析后的全表是 [`docs/theme-values.md`](../../docs/theme-values.md)。平台主题：[`apple`](themes/apple/README.md)、[`material`](themes/material/README.md)、[`winui`](themes/winui/README.md)。风格预设的取值来源与取舍写在各自目录的 README。

改主题后：`bun run theme:build && bun run check:theme`。
