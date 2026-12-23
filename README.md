# userscripts

## MissAV & SupJav Tools

- 文件：`js/missav&supjav.user.js`
- 当前版本：**2.1.2**

### v2.1.2 修复
SupJav 使用 **ST（StreamTape）** 时，点暂停会被脚本延迟自动播放再次拉起。

修复要点：
- 增加 `userPaused` 用户意图标记
- 选服后的延迟 `play` 在用户暂停后不再发送
- 区分 `source: auto` / `source: user`
- 监听播放器原生 pause/play，尊重用户在播放器上的操作
