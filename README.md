# 日历笔记（CaliendarBook）

「日历笔记」是一款竖屏月历应用，支持 Android 和离线 HTML，按 Redmi Note 12 Turbo 的 9∶20 屏幕比例预览。

- **电脑预览**　用浏览器打开 [demo/redmi.html](demo/redmi.html)，可以在原大和适应窗口之间切换。
- **手机试用**　只需将 [preview/yuejian.html](preview/yuejian.html) 传到手机，用支持 JavaScript 的浏览器打开。
- **直接打开**　[demo/index.html](demo/index.html) 使用同一套竖屏界面，不显示模拟手机边框。

![月历与当天的待办状态](preview/overview.png)

[查看 1080 × 2400 原图](preview/redmi.png)

## 操作

- 左右滑动或点顶部箭头翻月，点月份选择年月，点「今天」回到当前月。
- 点日期查看和添加记事、待办，可选黑、蓝、红三色。
- 点待办框切换完成状态。点记录文字可以编辑或删除，点编辑页顶部日期可以改期。在月历上按住文字约半秒，也能拖到另一天。删除和拖动后可立即撤销。
- 设置中可以放大格内文字、切换农历显示、调整每周起始日或清除未改动的示例记录。

## 预览和数据

原型使用系统默认字体。电脑的模拟屏幕为 396 × 880 个 CSS 像素，按窗口等比例缩放。状态栏、开孔及手势条仅作示意。实际可用空间受系统缩放、浏览器工具栏和输入法影响。截图来自浏览器模拟。

记录只保存在当前浏览器的本地存储中。不同文件、路径或浏览器的数据可能不互通。新版首次打开时会复制同源旧版中有日期的记事和待办，保留旧版原始数据。部分手机文件预览器会限制脚本或存储，试用时请勿用它保存重要数据。

## 应用图标

图标是一张右下角微微卷起的日历，红色圆圈里的白勾代表已完成的待办。下图模拟圆角、圆形和单色主题，实际形状和主题色由桌面决定。

![日历笔记桌面图标预览](preview/icon-preview.png)

[SVG 源文件](demo/app-icon.svg) · [512 × 512 PNG](preview/app-icon.png) · [Android 矢量前景](android/src/main/res/drawable/ic_launcher_foreground.xml)

## 修改原型

源文件在 `demo/`。修改 HTML、CSS、JavaScript 或 SVG 图标后，运行 `python3 demo/pack.py` 可重新生成手机单文件版，无需安装依赖。预览图为静态截图。
