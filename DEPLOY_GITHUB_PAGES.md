# 元树官网 GitHub Pages 上线说明

## 重要原则

只把 `website/` 里面的文件复制到一个新的独立仓库。不要把上一级目录中的业务系统源码、数据库、CSV、上传文件、备份或配置文件推送到公开仓库。

官网部署后仍然与原业务系统完全独立。

## 1. 创建独立仓库

在 GitHub 新建一个公开仓库，例如：

```text
yuanshu-website
```

把当前 `website/` 目录中的全部内容，包括隐藏的 `.github/` 和 `.nojekyll`，放到这个新仓库的根目录。

仓库根目录应至少包含：

```text
.github/workflows/pages.yml
.nojekyll
index.html
robots.txt
site.webmanifest
sitemap.xml
assets/
seo/
```

不要把官网再次嵌套到 `website/website/`。

## 2. 选择 GitHub Actions 发布

进入新仓库：

```text
Settings → Pages → Build and deployment
```

将 Source 选择为：

```text
GitHub Actions
```

提交并推送到 `main` 分支后，仓库里的 `pages.yml` 会自动上传并发布静态文件。

首次部署完成后，GitHub Pages 会提供一个默认地址，例如：

```text
https://你的用户名.github.io/yuanshu-website/
```

## 3. 安装域名前先更新 SEO

如果先用默认 GitHub 地址测试，可以让 `seo.js` 运行时处理页面地址；正式域名确定后，必须在本地重新运行静态 SEO 生成器，再提交部署：

```bash
cd website
SITE_URL=https://www.你的域名.com \
LASTMOD=2026-12-22 \
node seo/generate.mjs
```

该命令会：

- 在 `index.html` 写入正式 canonical 和 `og:url`；
- 把 Open Graph、Twitter 分享图改为绝对地址；
- 生成 `sitemap.xml`；
- 把 sitemap 地址写入 `robots.txt`。

域名或部署目录变化后，应再次运行，不要沿用旧域名。

## 4. 绑定自定义域名

假设官网使用：

```text
www.example.com
```

在域名 DNS 中添加：

```text
类型：CNAME
主机记录：www
记录值：你的GitHub用户名.github.io
```

如果要让裸域名 `example.com` 也访问官网，添加 GitHub Pages 官方 A 记录：

```text
185.199.108.153
185.199.109.153
185.199.110.153
185.199.111.153
```

然后回到：

```text
GitHub 仓库 → Settings → Pages → Custom domain
```

填写主域名。GitHub DNS 检查通过后，勾选：

```text
Enforce HTTPS
```

同时在独立仓库根目录保留一个没有扩展名的 `CNAME` 文件，内容只写主域名，例如：

```text
www.example.com
```

如果在 GitHub Pages 设置中配置域名后仓库自动生成了 `CNAME`，请保留自动生成的版本，不要重复创建。

DNS 通常几分钟到数小时生效。HTTPS 证书可能在 DNS 生效后继续等待一段时间。

## 5. 上线后检查

- 打开正式 HTTPS 域名，检查桌面端和手机端；
- 检查微信二维码、系统界面切换、业务流程切换和导航；
- 查看页面源代码，确认 canonical、`og:url` 和分享图均为正式域名；
- 访问 `/robots.txt` 和 `/sitemap.xml`；
- 把 sitemap 提交到百度搜索资源平台、Google Search Console 和 Bing Webmaster Tools；
- 在微信中发送链接，检查标题、描述和分享图；
- 不要把本地 `127.0.0.1` 或 GitHub 临时预览地址提交给搜索平台。
