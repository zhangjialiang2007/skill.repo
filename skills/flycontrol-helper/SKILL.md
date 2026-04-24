---
name: flycontrol-helper
description: |
  This skill should be used when users need help with FlyControlComponent in THING.js projects.
  It provides guidance on creating, configuring, and customizing the FlyControlComponent for 3D object navigation
  with first/third-person view, keyboard/mouse controls, ground collision, and animation support.
  Trigger phrases include: "fly control", "漫游控制", "第一人称", "第三人称", "add fly control", 
  "设置飞行控制", "人物漫游", "角色控制", or any questions about FlyControlComponent usage.
---

# FlyControlComponent Helper Skill

## Purpose

This skill helps developers create and configure FlyControlComponent for 3D object navigation in THING.js applications. It provides ready-to-use templates and API references for common use cases.

## When to Use

Use this skill when:
- User wants to add fly control/navigation to a 3D object
- User asks about first-person or third-person view setup
- User needs help with keyboard/mouse controls configuration
- User wants to set up ground collision for player movement
- User needs to configure animation bindings for character actions
- User asks about FlyControlComponent API or usage

## How to Use

### Step 1: Understand the User's Need

Ask or infer the following:
1. Is it first-person or third-person view?
2. **IMPORTANT: What is the floor/ground object for collision?** If user doesn't specify, ask them to identify or create a floor object
3. Should animations be bound to movement states?
4. Any custom key bindings needed?

**Floor Object Requirement:**
- `setFloorObject()` is **REQUIRED** - the component needs a floor object for collision detection and ground clamping
- **Do NOT suggest creating a new floor object or using the player itself as floor**
- If user hasn't specified a floor object, **ASK DIRECTLY**: 
  > "请提供用于碰撞检测的地面对象。请告诉我地面对象的名称(name)、ID、或标签(tags)，我会通过 app.query() / app.find() 等方法查询获取该对象。"
- Examples of valid responses from user:
  - "地板叫 'floor'"
  - "ID 是 'ground_01'"
  - "标签是 ['Ground', 'Terrain']"
- After user provides the identifier, use app methods to query:
  ```javascript
  // by name
  var floor = app.query('floor')[0];
  // by id
  var floor = app.findById('ground_01');
  // by tag
  var floor = app.queryByTags(['Ground'])[0];
  // by selector
  var floor = app.query('.Ground')[0];
  ```

### Step 2: Provide Code Template

Based on the user's requirements, generate the appropriate code using `references/api_reference.md` as the API guide.

### Step 3: Common Use Cases

#### Basic First-Person Navigation
```javascript
// Create component and add to object
let component = new THING.EXTEND.FlyControlComponent({ time: 2000 });
player.addComponent(component, 'flyControl');

// Set required properties
player.flyControl.setFloorObject(floorObject);
player.flyControl.setAttachCamera(app.camera);
player.flyControl.setFirstPersonView(true);
player.flyControl.setEyeHeight(1.8);
```

#### Third-Person Follow Camera
```javascript
let component = new THING.EXTEND.FlyControlComponent({ time: 2000 });
player.addComponent(component, 'flyControl');
player.flyControl.setFloorObject(floorObject);
player.flyControl.setAttachCamera(app.camera);
player.flyControl.setFirstPersonView(false);
player.flyControl.setThirdPersonCameraDis(5);
```

#### With Animation Bindings
```javascript
let component = new THING.EXTEND.FlyControlComponent({ time: 2000 });
player.addComponent(component, 'flyControl');
player.flyControl.setFloorObject(floorObject);
player.flyControl.setAttachCamera(app.camera);
player.flyControl.setFirstPersonView(true);
player.flyControl.setInteractActionName(THING.EXTEND.InteractType.Idle, "站立");
player.flyControl.setInteractActionName(THING.EXTEND.InteractType.Walk, "行走");
player.flyControl.setInteractActionName(THING.EXTEND.InteractType.Run, "跑步");
player.flyControl.setInteractActionName(THING.EXTEND.InteractType.Jump, "跳跃");
```

#### Without Animation (Simple Box/Cube)
```javascript
let component = new THING.EXTEND.FlyControlComponent({ time: 2000 });
player.addComponent(component, 'flyControl');
player.flyControl.setFloorObject(floorObject);
player.flyControl.setAttachCamera(app.camera);
player.flyControl.setFirstPersonView(true);
```

### Step 4: Key Points to Mention

Always remind users:
1. `setAttachCamera(app.camera)` is required
2. **`setFloorObject()` is REQUIRED** - without it, the player will fall through the ground
3. **Do NOT create a new floor object or suggest using player as floor**
4. If floor is not specified, **ask user to provide the floor object's name/id/tag**
5. Animation names must match the model's actual animations
6. Pointer lock mode can be enabled for better mouse control

## API Reference Location

Detailed API documentation is available in: `references/api_reference.md`

## Example Files

For complete working examples, refer to:
- `core/thing.extend/examples/flycontrol_test.html` - Full featured demo with GUI controls
- Source code: `core/thing.extend/src/components/FlyControlComponent.js`
