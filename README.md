# 贪吃蛇

经典贪吃蛇游戏的现代 Web 实现。

## 特性

- 经典贪吃蛇玩法，支持键盘 (方向键/WASD) 和触摸控制
- 特殊食物/道具系统：星星 (加速+高分)、药丸 (缩短)、护盾 (免疫一次死亡)
- 5 款蛇身皮肤：经典绿、火焰橙、冰霜蓝、暗黑紫、彩虹
- 4 种背景主题：深色、浅色、像素复古、渐变彩色
- 7 个成就等待解锁
- 排行榜 (LocalStorage 存储 Top 10)
- Web Audio API 合成音效
- 响应式设计，支持桌面和移动端
- 零依赖，纯静态部署

## 快速开始

```bash
# 本地预览
python3 -m http.server 8080
# 然后访问 http://localhost:8080
```

## 部署

### Vercel
```bash
vercel --prod
```

## 文件结构

```
snake/
├── index.html           # 入口页面
├── css/
│   └── main.css         # 全局样式 + CSS 变量
├── js/
│   ├── game.js          # 游戏主控制器
│   ├── snake.js         # 蛇实体逻辑
│   ├── food.js          # 食物/道具管理
│   ├── render.js        # Canvas 渲染
│   ├── input.js         # 键盘/触摸输入
│   ├── audio.js         # Web Audio 音效
│   ├── storage.js       # LocalStorage
│   ├── ui.js            # UI 管理
│   └── achievements.js  # 成就系统
└── assets/              # 静态资源
```

## 控制

| 操作 | 桌面 | 移动 |
|------|------|------|
| 移动 | 方向键 / WASD | 滑动 / 虚拟方向键 |
| 暂停 | Space / P | 暂停按钮 |

## 食物类型

| 食物 | 颜色 | 效果 |
|------|------|------|
| 苹果 | 红色 | +10 分，长度 +1 |
| 星星 | 金色 | +30 分，长度 +1，临时加速 |
| 药丸 | 蓝色 | +5 分，长度 -2 |
| 护盾 | 银色 | 免疫一次死亡 |
| 炸弹 | 黑色 | 立即死亡 |

## 技术栈

- HTML5 Canvas 2D
- 原生 ES6+ JavaScript
- CSS3 + CSS 变量 (主题切换)
- Web Audio API (音效合成)
- LocalStorage (数据持久化)
