# Forest Bathing Questionaire 3 - 本地运行指南

### 第一步：安装 Node.js 14（只需做一次）

1. **打开浏览器**，访问：https://nodejs.org/
2. 请安装 Node.js 14.x 版本

#### 验证安装成功：

1. 打开terminal窗口
   - 在Windows系统中，可以按 `Win + R` 键，输入 `cmd`，按回车打开terminal窗口；或者在开始界面搜索命令提示符/cmd打开
   - 在Mac系统中，可以按 `Command + 空格` 打开聚焦搜索，输入 `terminal`，按回车打开terminal窗口
2. 在terminal窗口中输入：`node -v`，按回车
3. 如果显示版本号（例如 `v14.21.3`），说明安装成功 ✅

---

## 第二步：获取项目文件（只需做一次）

### 如果已经有项目文件夹：

跳过这一步，直接进入"第三步"。

### 如果需要从 GitHub 下载：

#### 方法 A：直接下载 ZIP 解压 (data-prod branch)

1. 进入https://github.com/huyouzhi112/forestbathing_questionnaire，进入**data-prod** branch
2. 点击绿色的 **"Code"** 按钮，选择 **"Download ZIP"**
4. 下载完成后，解压到本地任意位置
5. 记住解压后的项目文件夹的位置：
   - 进入解压缩后的文件夹，项目文件夹底下应能看见`public`和`src`文件夹，此时的位置即为项目文件夹位置**例如：`D:\Files\forestbathing_questionnaire-data-prod\forestbathing_questionnaire-data-prod`**

#### 方法 B：使用 Git 并进入 data-prod branch（需要先安装 Git）

```bash
git clone https://github.com/huyouzhi112/forestbathing_questionnaire.git
```
```bash
cd forestbathing_questionnaire
```
```bash
git checkout data-prod
```

---

## 第三步：打开terminal并进入项目文件夹

1. 打开terminal窗口
2. 输入 `cd`，然后空格，然后输入项目文件夹的完整路径，回车
   - 假设你的项目文件夹在 `D:\Files\forestbathing_questionnaire-data-prod\forestbathing_questionnaire-data-prod`，那么输入：
     ```bash
     cd D:\Files\forestbathing_questionnaire-data-prod\forestbathing_questionnaire-data-prod
     ```
        按回车。
    - 注意Windows系统中，倘若需要切换所在盘的位置（如本来在C盘而项目文件夹在D盘），则需要先输入`D:`，回车，然后再执行上述cd命令。

#### 验证是否进入正确的文件夹：

输入以下命令，按回车：
- **Windows**: `dir`
- **Mac**: `ls`

你应该能看到很多文件和文件夹的名字，包括：
- `public`
- `src`
- `package.json`

如果看到这些，说明你在正确的位置了！✅

---

## 第四步：安装项目依赖（只需做一次）

在刚才打开并进入项目文件夹的terminal窗口中，输入以下命令，然后按回车：

```bash
npm install
```

**等待过程：**
- 这个过程可能需要 5-10 分钟，取决于网络速度
- 你会看到很多文字在滚动，这是正常的
- 可能会看到一些警告（warning），**这是正常的，不用担心**
- 等待直到看到命令行提示符再次出现（例如 `D:\Files\forestbathing_questionnaire-data-prod\forestbathing_questionnaire-data-prod>`）

**常见问题：**

❌ **如果出现错误提示包含 "npm" 不是内部或外部命令**：
- 说明 Node.js 没有安装成功，请回到"第一步"重新安装

❌ **如果安装过程中断或报错**：
- 删除项目文件夹中的 `node_modules` 文件夹（如果存在）
- 重新运行 `npm install`

✅ **安装成功标志：**
- 项目文件夹中会出现一个名为 `node_modules` 的新文件夹
- 命令行没有红色的错误提示

---

## 第五步：运行网站

### 启动网站：

在刚才打开并进入项目文件夹的terminal窗口中，输入：

```bash
npm run dev
```

按回车。

**正常情况下，你会看到：**
```bash
<i> [webpack-dev-server] Project is running at:
<i> [webpack-dev-server] Loopback: http://localhost:8080/
```

⚠️ 注意：不要关闭这个terminal窗口！网站运行期间，这个窗口必须保持打开。关闭它会停止网站。

---

## 第六步：在浏览器中打开网站


在浏览器地址栏中输入：

```
http://localhost:8080/static/forest_bathing_questionnaire3.html
```

按回车。

**等待启动：**
- 网页可能需要一段时间来加载。加载时，你的terminal会刷新文字。当terminal窗口中出现类似以下文字时，说明网站启动成功：
    ```bash
    webpack 5.x.x compiled successfully in xxxx ms
    ```
    或者
    ```bash
    webpack 5.x.x compiled with x warnings in xxxx ms
    ```

⚠️ 注意：不要关闭这个terminal窗口！网站运行期间，这个窗口必须保持打开。关闭它会停止网站。


✅ **成功！** 你现在应该能看到问卷网站的首页了！

---

## 日常使用流程

### 每次运行网站时：

1. **打开terminal窗口** → 进入项目文件夹（参考"第三步"）
2. **运行命令**：`npm run dev`
3. **打开浏览器**：访问 `http://localhost:8080/static/forest_bathing_questionnaire3.html`


