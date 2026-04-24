# FlyControlComponent API 参考

## 组件概述

`FlyControlComponent` 是 THING.js 的扩展组件，为 3D 对象提供漫游控制功能，支持第一/第三人称视角、地面碰撞检测、键盘鼠标交互等。

## 快速使用模板

```javascript
// 1. 创建组件并添加到对象
let component = new THING.EXTEND.FlyControlComponent({ time: 2000 });
player.addComponent(component, 'flyControl');

// 2. 设置地面对象（用于碰撞检测）
player.flyControl.setFloorObject(floorObject);

// 3. 附加相机
player.flyControl.setAttachCamera(app.camera);

// 4. 设置视角模式
player.flyControl.setFirstPersonView(true);  // true=第一人称, false=第三人称

// 5. 可选：设置相机高度
player.flyControl.setEyeHeight(1.8);
```

## 核心方法

### 创建与配置

#### `new THING.EXTEND.FlyControlComponent({ time: 2000 })`
创建组件实例。`time` 参数表示更新频率（毫秒）。

#### `setAttachCamera(camera, cameraNear?)`
设置附加的相机。
- `camera`: THING.Camera 对象
- `cameraNear`: 相机近平面距离，默认 0.1

#### `setFirstPersonView(firstPersonView)`
设置视角模式。
- `firstPersonView = true`: 第一人称视角
- `firstPersonView = false`: 第三人称视角

### 地面与碰撞

#### `setFloorObject(floorobj)`
设置地面对象，用于限定移动范围和碰撞检测。
- 支持类型：单个 Object3D、Object3D 数组、Selector
```javascript
// 单个对象
player.flyControl.setFloorObject(floor);

// 多个对象
player.flyControl.setFloorObject([floor1, floor2]);

// 通过选择器
player.flyControl.setFloorObject(scene.queryByTags('Ground')[0]);
```

### 视角与高度

#### `setEyeHeight(height)`
设置眼睛/相机高度（相对于地面）。
```javascript
player.flyControl.setEyeHeight(1.8);  // 默认 1.0
```

#### `setThirdPersonCameraDis(dis)`
设置第三人称视角下相机与对象的距离。
```javascript
player.flyControl.setThirdPersonCameraDis(2.5);  // 默认 2.5
```

#### `setPlayerTurning(turning)`
设置玩家初始转向角度（度）。
```javascript
player.flyControl.setPlayerTurning(90);
```

### 俯仰角控制

#### `setMinPitch(pitch)`
设置最小俯仰角（向下看的最大角度）。
```javascript
player.flyControl.setMinPitch(-45);  // 向下最多45度
```

#### `setMaxPitch(pitch)`
设置最大俯仰角（向上看的最大角度）。
```javascript
player.flyControl.setMaxPitch(60);  // 向上最多60度
```

### 速度控制

#### `setInteractSpeed(type, speed)`
设置移动/飞行速度。
- `type`: THING.EXTEND.InteractType.Walk - 行走速度
- `type`: THING.EXTEND.InteractType.Run - 奔跑速度
- `type`: THING.EXTEND.InteractType.Jump - 跳跃初速度
- `type`: THING.EXTEND.InteractType.Fly - 飞行速度
```javascript
player.flyControl.setInteractSpeed(THING.EXTEND.InteractType.Walk, 5.0);
player.flyControl.setInteractSpeed(THING.EXTEND.InteractType.Run, 10.0);
player.flyControl.setInteractSpeed(THING.EXTEND.InteractType.Jump, 8.0);
```

#### `setPitchSpeed(speed)` / `setYawSpeed(speed)`
设置俯仰/偏航速度。

### 动作动画

#### `setInteractActionName(type, actionName)`
设置交互状态对应的动画名称。
```javascript
player.flyControl.setInteractActionName(THING.EXTEND.InteractType.Idle, "站立");
player.flyControl.setInteractActionName(THING.EXTEND.InteractType.Walk, "移动");
player.flyControl.setInteractActionName(THING.EXTEND.InteractType.Run, "跑步");
player.flyControl.setInteractActionName(THING.EXTEND.InteractType.Jump, "跳跃");
player.flyControl.setInteractActionName(THING.EXTEND.InteractType.MoveLeft, "左走");
player.flyControl.setInteractActionName(THING.EXTEND.InteractType.MoveRight, "右走");
```

#### `setInteractActionSpeed(type, actionSpeed)`
设置动画播放速度。
```javascript
player.flyControl.setInteractActionSpeed(THING.EXTEND.InteractType.Walk, 1.5);
```

### 热键配置

#### `setHotKey(type, code)`
设置操作对应的按键。
```javascript
// 使用 WASD
player.flyControl.setHotKey(THING.EXTEND.FlyControlKeyType.ForwardKey, THING.CodeType.KeyW);
player.flyControl.setHotKey(THING.EXTEND.FlyControlKeyType.BackwardKey, THING.CodeType.KeyS);
player.flyControl.setHotKey(THING.EXTEND.FlyControlKeyType.LeftwardKey, THING.CodeType.KeyA);
player.flyControl.setHotKey(THING.EXTEND.FlyControlKeyType.RightwardKey, THING.CodeType.KeyD);

// 使用方向键
player.flyControl.setHotKey(THING.EXTEND.FlyControlKeyType.ForwardKey, THING.CodeType.ArrowUp);
```

**默认热键映射：**
- W/S: 前进/后退
- A/D: 左移/右移
- R/T: 上升/下降
- Q/E: 左转/右转
- F: 飞行模式
- Space: 跳跃

### 鼠标控制

#### `setPointerLockEnable(enable)`
启用/禁用指针锁定模式。
```javascript
player.flyControl.setPointerLockEnable(true);   // 启用指针锁定
player.flyControl.setPointerLockEnable(false);  // 禁用指针锁定
```

#### `enableChangeDirecetionByMouseMove(enable)`
设置是否允许鼠标移动改变方向。
```javascript
player.flyControl.enableChangeDirecetionByMouseMove(false);
```

#### `enableLockPointerByMouseDown(enable)`
设置是否可以通过鼠标按下锁定指针。
```javascript
player.flyControl.enableLockPointerByMouseDown(true);
```

#### `setMouseOppositeMode(opposite)`
设置鼠标操作方向模式。
```javascript
player.flyControl.setMouseOppositeMode(true);   // 反向
player.flyControl.setMouseOppositeMode(false);  // 同向
```

### Focus UI

#### `setFocusUI(focus_ui)`
设置焦点 UI 元素（用于鼠标拾取）。
```javascript
let focusDIV = document.createElement("DIV");
focusDIV.style.cssText = "position:absolute; width:10px; height:10px; background:transparent;";
document.body.appendChild(focusDIV);
player.flyControl.setFocusUI(focusDIV);
```

#### `getPickedObject()`
获取当前被拾取的对象。
```javascript
let picked = player.flyControl.getPickedObject();
```

### 其他配置

#### `setClearInteractWhenFocusOut(clear)`
设置失去焦点时是否清除交互效果。
```javascript
player.flyControl.setClearInteractWhenFocusOut(true);
```

#### `setUseLocalUp(use)`
设置是否使用对象的 up 向量（用于倾斜地形）。
```javascript
player.flyControl.setUseLocalUp(true);
```

### InteractType 枚举值

```javascript
THING.EXTEND.InteractType.Idle      // 待机
THING.EXTEND.InteractType.Walk     // 行走
THING.EXTEND.InteractType.Run      // 奔跑
THING.EXTEND.InteractType.Jump     // 跳跃
THING.EXTEND.InteractType.MoveLeft  // 左移
THING.EXTEND.InteractType.MoveRight // 右移
THING.EXTEND.InteractType.MoveUp    // 上升
THING.EXTEND.InteractType.MoveDown  // 下降
THING.EXTEND.InteractType.FlyUp    // 飞行上升
THING.EXTEND.InteractType.Fly      // 飞行
THING.EXTEND.InteractType.FlyDown  // 飞行下降
```

### FlyControlKeyType 枚举值

```javascript
THING.EXTEND.FlyControlKeyType.ForwardKey   // 前进
THING.EXTEND.FlyControlKeyType.BackwardKey // 后退
THING.EXTEND.FlyControlKeyType.LeftwardKey // 左移
THING.EXTEND.FlyControlKeyType.RightwardKey // 右移
THING.EXTEND.FlyControlKeyType.UpwardKey   // 上升
THING.EXTEND.FlyControlKeyType.DownwardKey // 下降
THING.EXTEND.FlyControlKeyType.TurnLeftKey // 左转
THING.EXTEND.FlyControlKeyType.TurnRightKey // 右转
THING.EXTEND.FlyControlKeyType.FlyKey      // 飞行
THING.EXTEND.FlyControlKeyType.JumpKey     // 跳跃
```

## 典型使用场景

### 场景1：基础漫游（第一人称）
```javascript
let component = new THING.EXTEND.FlyControlComponent({ time: 2000 });
player.addComponent(component, 'flyControl');
player.flyControl.setFloorObject(floor);
player.flyControl.setAttachCamera(app.camera);
player.flyControl.setFirstPersonView(true);
player.flyControl.setEyeHeight(1.8);
```

### 场景2：第三人称跟随
```javascript
let component = new THING.EXTEND.FlyControlComponent({ time: 2000 });
player.addComponent(component, 'flyControl');
player.flyControl.setFloorObject(floor);
player.flyControl.setAttachCamera(app.camera);
player.flyControl.setFirstPersonView(false);
player.flyControl.setThirdPersonCameraDis(5);
player.flyControl.setPlayerTurning(180);
```

### 场景3：带动画的角色控制
```javascript
let component = new THING.EXTEND.FlyControlComponent({ time: 2000 });
player.addComponent(component, 'flyControl');
player.flyControl.setFloorObject(floor);
player.flyControl.setAttachCamera(app.camera);
player.flyControl.setInteractActionName(THING.EXTEND.InteractType.Idle, "站立");
player.flyControl.setInteractActionName(THING.EXTEND.InteractType.Walk, "行走");
player.flyControl.setInteractActionName(THING.EXTEND.InteractType.Run, "跑步");
player.flyControl.setInteractActionName(THING.EXTEND.InteractType.Jump, "跳跃");
```

### 场景4：自定义热键
```javascript
let component = new THING.EXTEND.FlyControlComponent({ time: 2000 });
player.addComponent(component, 'flyControl');
// 使用方向键代替 WASD
player.flyControl.setHotKey(THING.EXTEND.FlyControlKeyType.ForwardKey, THING.CodeType.ArrowUp);
player.flyControl.setHotKey(THING.EXTEND.FlyControlKeyType.BackwardKey, THING.CodeType.ArrowDown);
player.flyControl.setHotKey(THING.EXTEND.FlyControlKeyType.LeftwardKey, THING.CodeType.ArrowLeft);
player.flyControl.setHotKey(THING.EXTEND.FlyControlKeyType.RightwardKey, THING.CodeType.ArrowRight);
```

## 注意事项

1. **必须调用 `setAttachCamera`**：组件需要相机才能正常工作
2. **必须设置 `setFloorObject`**：地面对象是必需的！没有地面对象，玩家会穿过地面掉落
3. **动画绑定**：如果需要动画，需要在模型中预先定义对应名称的动画
4. **指针锁定**：在第一人称模式下建议启用指针锁定以获得更好的鼠标控制体验
5. **Earth 模式不支持飞行**：在地球模式下无法使用飞行功能
