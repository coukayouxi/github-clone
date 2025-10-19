# GitHub Clone - HTML5 版本

这是一个使用纯 HTML5、CSS 和 JavaScript 构建的 GitHub 界面克隆项目，没有后端依赖，所有数据均为模拟数据。

## 项目结构

```
github-clone/
├── assets/           # 静态资源文件
│   ├── style.css     # 主样式文件
│   └── repo-style.css # 仓库详情页样式
├── data/             # 模拟数据文件
│   ├── index.json    # 仓库数据索引文件
│   ├── repo1.json    # Vue.js 仓库数据
│   ├── repo2.json    # React 仓库数据
│   └── repo3.json    # Three.js 仓库数据
├── utils/            # 工具函数
│   └── dataLoader.js # 数据加载器
├── views/            # 页面视图
│   └── repository.html # 仓库详情页
├── index.html        # 主页面
├── app.js            # 主页面逻辑
└── repo.js           # 仓库详情页逻辑
```

## 功能特点

1. 主页展示用户资料和仓库列表
2. 仓库详情页展示文件结构
3. 可以 star 和 fork 仓库
4. 支持分支切换功能
5. 所有数据来自 `data` 目录下的 JSON 文件
6. 响应式设计，适配移动设备

## 数据结构

每个仓库的数据文件包含以下信息：
- id: 仓库唯一标识
- name: 仓库名称
- fullName: 仓库完整名称
- description: 仓库描述
- language: 主要编程语言
- stars: star 数量
- forks: fork 数量
- watchers: 关注者数量
- issues: 问题数量
- updatedAt: 最后更新时间
- owner: 仓库所有者信息
- branches: 仓库分支信息
- files: 仓库文件结构

### 索引文件

`data/index.json` 文件包含所有仓库数据文件的路径列表，用于动态加载数据。

### 分支功能

仓库详情页支持分支切换功能：
- 通过 URL 参数 `branch` 指定要查看的分支
- 页面上提供分支选择器，可以切换不同的分支
- 默认显示标记为默认的分支

## 使用方法

1. 直接在浏览器中打开 `index.html` 即可运行
2. 访问仓库详情页时可以通过 URL 参数指定仓库和分支，例如：`views/repository.html?id=1&branch=dev`