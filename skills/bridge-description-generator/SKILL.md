---
name: "bridge-description-generator"
description: "Generates description documents for JS bridge files. Invoke when user needs to create or update description.txt files for JS bridge classes."
---

# 桥接描述生成器

## 功能描述

该工具用于为JavaScript桥接类文件生成规范化的描述文档，主要功能包括：

1. **代码合规性检查**
   - 检查JavaScript文件语法是否正确
   - 验证导出方式是否正确
   - 检查导出接口是否有完整的注释

2. **文档结构搭建**
   - 创建`description.txt`文件
   - 生成标准文档结构，包括：
     - @file标题
     - 接口总结
     - 适用场景
     - 实例名称（需要用户输入）
     - 调用示例
     - 方法调用规范

3. **接口描述生成**
   - 为每个接口生成符合JSDoc标准的描述
   - 确保每个接口描述总字数不超过500字
   - 正确标注参数默认值（使用[xxx=xxx]格式）

## 使用步骤

1. **选择目标JS文件**：指定需要生成描述文档的JavaScript桥接类文件

2. **验证代码合规性**：工具会自动检查文件语法、导出方式和注释完整性
   - 检查JavaScript文件语法是否正确。如果有错误，则中断生成过程，并提示用户修改并指明问题位置和原因
   - 验证导出方式是否正确，默认导出方式为`export default class MySceneBridge {}`，如果不是是默认
   导出方式，则中断生成过程，提示用户修改
   - 询问用户：是否允许自动补全注释？
      - 如用户选择自动补全注释，则工具会根据代码自动生成注释。
      - 如果用户选择不自动补全注释，则工具检查是否有完整注释，若没有，则中断生成过程，提示用户手动输入注释。
      - 注释包括接口用途、参数说明、参数默认值（可选）、返回值描述等

3. **输入实例名称**：用户需要提供桥接类的实例名称
   - 询问用户：请输入桥接类的实例名称（例如：MySceneBridge）
   - 如果用户不输入，则使用提供脚本的导出类类名作为实例名称，但是首字母需要改为小写

4. **生成文档结构**：工具会创建`description.txt`文件并搭建基础结构

5. **完善接口描述**：工具会自动分析代码并生成接口描述，如需用户输入会进行提示

## 文档结构说明

生成的`description.txt`文件包含以下部分：

- **@file**：文件标题和简短描述
- **接口总结**：列出所有可用接口
- **适用场景**：说明文档的使用场景
- **实例名称**：用户指定的桥接类实例名称
- **调用示例**：提供典型的方法调用示例
- **方法调用规范**：说明方法调用的注意事项
- **接口描述**：每个接口的详细说明，包括：
  - 接口用途
  - 参数说明（含默认值）
  - 返回值描述

## 示例输出

```
/**
 * @file 移动集团3D大屏系统场景桥接 API
 * 
 * 本文件提供与 3D 场景交互的统一接口，包括：
 * 1. 获取当前所处业务层级位置接口：getCurrentMenu
 * 2. 切换业务层级接口：switchLayer
 * 3. 切换行政区划接口：changeToAdministrativeArea
 * 4. 切换自定义区域接口：enterCustomArea
 * 5. 设置某一时刻时间接口：updateTime
 * 6. 获取 n 天前的同一时刻接口：getSameTimeNDaysAgo
 * 
 * 适用场景：
 * - 大模型可基于代码说明自动生成代码文本
 *
 * 实例名称：
 * - MySceneBridge
 * 
 * 调用示例：
 * // 切换一级主题
 * return await MySceneBridge.switchLayer('重点区域', null, null);
 * // 切换二级主题
 * return await MySceneBridge.switchLayer('重点区域', '高铁专网', null);
 * // 切换多个图层
 * return await MySceneBridge.switchLayer('全网无线', '资源覆盖', '基站退服，基站停电', true);
 * 
 * 方法调用规范：
 * 1. 每个方法使用 await 关键字，通过 MySceneBridge 实例调用
 * 2. 尽可能使用已有的函数调用来完成用户需求，而不是自动生成相关实现代码
 * 3. 需要仔细分析参数类型，当函数的输入参数为上一个函数的返回值时，需要根据返回值及返回值内属性含义，慎重选择返回值或其内部属性
 * 4. 自动生成的代码，需要严格符合javascript代码的规范
 */

/**
 * 获取当前所处业务层级位置
 * @returns {array} 操作结果 [一级主题, 二级主题]
 */
getCurrentMenu()

/**
 * 切换业务层级
 * 支持切换一级主题、二级主题、图层
 * 
 * @param {string} topic 一级主题名称，优先级：用户指定 > 当前一级主题 > 全局检索
 * @param {string | null} [subtopic=null] 二级主题名称，优先级：用户指定 > 当前二级主题 > 全局检索，无二级主题时传入 null
 * @param {string | null} [layerName=null] 图层名称，优先级：用户指定 > 全局检索，多个图层用逗号分隔（如"基站退服，基站停电"），**禁止传图层分类**，图层分类表示其下多个图层的集合
 * @param {boolean} [active=true] 是否激活，默认 true（仅在切换图层时有效）
 * @returns {Object} 操作结果 {success: boolean, message: string}
 */
switchLayer(topic, subtopic, layerName, active)
```

## 注意事项

1. 确保目标JS文件是有效的桥接类文件，包含明确的方法定义和导出
2. 实例名称应与实际使用的实例名称保持一致
3. 接口描述会自动生成，但复杂的业务逻辑可能需要用户补充说明
4. 生成的文档会保存在与JS文件同目录下的`description.txt`文件中