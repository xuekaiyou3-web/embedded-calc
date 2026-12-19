# 嵌入式小算盘（Embedded Calc）

单文件 HTML 实用工具，浏览器直接打开 `index.html` 即可，零依赖、离线可用。

四个计算器，输入即算、一键复制结果：

- **UART 波特率**：外设时钟 + 目标波特率 + 过采样 16/8 → USARTDIV、BRR 寄存器值、实际波特率与误差（>2% 警告），含常用波特率预设。
- **定时器**：时钟 + 目标频率（或延时）→ 自动搜索最优 PSC/ARR 组合，显示实际频率、误差与分辨率。
- **ADC**：参考电压、位数、采样值 ↔ 输入电压双向换算，LSB 与量化误差。
- **电阻分压**：Vin/R1/R2 → Vout 与电流；按目标分压比反推 E24 标准阻值组合。

核心纯函数挂在 `window.EmbeddedCalc = {uart, timer, adc, divider}`，可用 `node test.js` 跑验收用例（需同目录有 index.html）。

由妙音的每日额度流水线用 OpenMinds Sol 生成、本地验收后发布。
