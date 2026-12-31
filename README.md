# 日历笔记（CaliendarBook）

「日历笔记」是一款竖屏月历应用，支持 Android 和离线 HTML，按 Redmi Note 12 Turbo 的 9∶20 屏幕比例预览。

- **电脑预览**　用浏览器打开 [demo/redmi.html](demo/redmi.html)，可以在原大和适应窗口之间切换。
- **Android 应用**　[构建并安装调试版](#android-构建与真机调试) 后，点桌面的「日历笔记」即可离线使用。
- **手机浏览器**　将 [preview/yuejian.html](preview/yuejian.html) 传到手机，用支持 JavaScript 的浏览器打开。
- **直接打开**　[demo/index.html](demo/index.html) 使用同一套竖屏界面，不显示模拟手机边框。

![月历与当天的待办状态](preview/overview.png)

[查看 1080 × 2400 原图](preview/redmi.png)

## 操作

- 左右滑动或点顶部箭头翻月，点月份选择年月，点「今天」回到当前月。
- 点日期查看和添加记事、待办，可选黑、蓝、红三色。
- 点待办框切换完成状态。点记录文字可以编辑或删除，点编辑页顶部日期可以改期。在月历上按住文字约半秒，也能拖到另一天。删除和拖动后可立即撤销。
- 设置中可以放大格内文字、切换农历显示、调整每周起始日或清除未改动的示例记录。

## 预览和数据

应用使用系统默认字体。Redmi Note 12 Turbo 真机运行 Android 15，屏幕为 1080 × 2400 像素，系统密度为 440 dpi。当前设置下，应用内月历的可用区域实测为 392 × 832 个 CSS 像素。电脑预览采用同样的可用区域，另留 40 像素模拟状态栏和开孔。上图来自浏览器模拟。系统缩放、导航模式和输入法都会影响实际可用空间。

Android 应用用系统 WebView 加载随 APK 打包的月历，无需联网。记录仅保存在应用内，和浏览器版各自独立。使用相同签名和包名覆盖安装可以保留记录，清除应用数据或卸载会删除记录。

浏览器版使用本地存储。不同文件、路径或浏览器的数据可能不互通。新版首次打开时会复制同源旧版中有日期的记事和待办，保留旧版原始数据。部分手机文件预览器会限制脚本或存储，试用时请勿用它保存重要数据。

## Android 构建与真机调试

本机使用 JDK 21、Android SDK Platform 35、Build Tools 35.0.0、Platform Tools 和 Python 3.9 以上版本。安装 SDK 后设置 `ANDROID_HOME`，并将 `$ANDROID_HOME/platform-tools` 加入 `PATH`。在仓库根目录执行以下命令，手机需开启 USB 调试并授权这台电脑。

```sh
cd android
./gradlew assembleDebug lintDebug
adb -d install -r build/outputs/apk/debug/CaliendarBook-debug.apk
adb -d shell am start -n com.kunzite1.caliendarbook.debug/com.kunzite1.caliendarbook.MainActivity
```

Gradle Wrapper 固定使用 8.11.1。首次构建需要下载依赖，缓存完整后可用 `./gradlew --offline assembleDebug` 离线打包。每次构建都会按需从 `demo/` 生成内置页面。

只调整网页时，可在仓库根目录运行 `python3 demo/usb_preview.py --check`。脚本通过 USB 在手机浏览器打开本机预览，用独立的测试数据检查翻月、六行月历和待办操作，再回到正常预览。改完代码后刷新手机页面即可查看效果。按 Ctrl+C 结束预览并移除端口转发。

## 应用图标

图标是一张右下角微微卷起的日历，红色圆圈里的白勾代表已完成的待办。下图模拟圆角、圆形和单色主题，实际形状和主题色由桌面决定。

![日历笔记桌面图标预览](preview/icon-preview.png)

[SVG 源文件](demo/app-icon.svg) · [512 × 512 PNG](preview/app-icon.png) · [Android 矢量前景](android/src/main/res/drawable/ic_launcher_foreground.xml)

## 修改原型

源文件在 `demo/`。修改 HTML、CSS、JavaScript 或 SVG 图标后，运行 `python3 demo/pack.py` 可重新生成手机单文件版，无需安装依赖。预览图为静态截图。
