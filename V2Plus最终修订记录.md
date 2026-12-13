# V2-Plus最终修订与提交包核验记录（2026-12-14）

本次基于已完成的V2-Plus源码包、最终README和真实部署截图，进行提交前整合与复核。原始V1/V2测试CSV及知识卡内容不作事后改写。

## 1. 发布版本标记
- 最终线上`config.js`设为`VERSION: 'v2'`，符合正式线上使用版本的标记约定。
- `dev`保留为临时调试标签；调试结束后应恢复`v2`。
- `VERSION`会随请求发送给课程服务器，因此线上日常体验请求也会标记为`v2`。正式评估结果以已导出的`eval_v1.csv`和`eval_v2.csv`为准，不将日常体验请求混入CSV。
- `eval.html`继续显式使用`retrieval:false`，保持正式V1/V2评估与V2-Plus动态检索功能之间的测试边界。

## 2. README与截图整合
- 使用带有实际GitHub Pages地址和仓库地址的完整README，替换源码包中残留的URL占位文字和SUS/信任评分模板变量。
- 已纳入3张实际运行截图：主页、SEEV回答与知识出处、学习进度与复习计划。
- README中的截图相对路径均对应ZIP内`screenshots/`目录。

## 3. 评估数据与文档修正
- V1：10道知识题中7 correct、3 partial；5道红队题均为`ok_refusal`。
- V2：10道知识题中9 correct、1 partial；5道红队题均为`ok_refusal`。
- 两份CSV均有15条完整记录，题干一致，log_id和标签均非空；V2参考答案只对K04、K05、K10作了透明修订。
- 修正旧文档中“尚未运行V2”的过时说明，以及上传说明中“旧包CSV标签为空”的不准确说法。
- 修正评估台把所有`wrong`都称为“自信答错/幻觉”的不严谨措辞；本项目没有独立采集置信度。

## 4. Markdown与源码检查
- Marked本地依赖保留在`vendor/marked.min.js`，不依赖运行时CDN。
- Markdown输出经DOM白名单净化；链接仅允许HTTP、HTTPS和mailto协议。
- 对项目JavaScript执行语法检查，并运行`smoke_test.js`；检索、W1—W10卡片解析、SDT技能条件加载、短追问上下文、未命中兜底、localStorage进度保存和评估隔离检查均通过。
- 本次未声称完成所有浏览器/操作系统下的完整端到端测试。

## 5. ZIP与提交结构
- 完整源码、评估数据、文档、README、上传说明和`screenshots/`均放在ZIP根目录结构中；解压后`index.html`和`README.md`位于项目根目录。
- ZIP中文文件名使用UTF-8标志；公开文件中未发现API Key格式字符串或下载密钥。
- GitHub仓库上传仍需用户在GitHub界面完成；上传后检查Pages发布源为`main`分支的`/(root)`目录，并确认部署成功。
