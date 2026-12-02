# Specification Quality Checklist: Astro Micro 主题迁移与导航增强

**Purpose**: Validate specification completeness and quality before proceeding to planning
**Created**: 2026-11-28
**Feature**: [spec.md](../spec.md)

## Content Quality

- [x] No implementation details (languages, frameworks, APIs)
- [x] Focused on user value and business needs
- [x] Written for non-technical stakeholders
- [x] All mandatory sections completed

## Requirement Completeness

- [x] No [NEEDS CLARIFICATION] markers remain
- [x] Requirements are testable and unambiguous
- [x] Success criteria are measurable
- [x] Success criteria are technology-agnostic (no implementation details)
- [x] All acceptance scenarios are defined
- [x] Edge cases are identified
- [x] Scope is clearly bounded
- [x] Dependencies and assumptions identified

## Feature Readiness

- [x] All functional requirements have clear acceptance criteria
- [x] User scenarios cover primary flows
- [x] Feature meets measurable outcomes defined in Success Criteria
- [x] No implementation details leak into specification

## Notes

### 第 3 轮校验（整体替换澄清后，2026-11-28）

第二轮澄清会话提出 3 个问题并全部得到答复，spec 随之做了一次范围重构：

- 主题替换方式：确认是**整体替换**，不是在 AstroPaper 基础上增量改造
- 内容约定：全面对齐 Astro Micro —— 内容目录 `src/content/blog/`、
  前置元数据字段 `date`
- 文章 URL：改为 `/blog/<slug>/`；站点按新项目对待，不做旧链接重定向
- 功能取舍：只保留 Astro Micro 原生功能，不移植 AstroPaper 独有功能

因此「主题迁移」章节重写为「主题整体替换」，需求编号重排
（FR-001~010 替换、FR-020~028 导航、FR-030~036 目录），
新增 SC-012（残留文件数为 0）与 SC-013（无重复构建），
Edge Cases 新增 5 条（元数据改名、草稿改名、旧目录残留、
AstroPaper 残留、Micro 自带 projects 集合）。

复核结果：全部 16 项仍通过，无需改动任何勾选状态。

### 第 2 轮校验（澄清后，2026-11-28）

澄清会话共提出 5 个问题并全部得到答复，已整合进 spec：

- 阅读次数功能整体取消（原 FR-030 ~ FR-036、User Story 4、SC-005、SC-006 已移除）
- 导航栏去掉 Projects 项（原 FR-017 反转为负向需求）
- Archive 图标确认为跳转归档页
- 正文根字号确认为 15px（原 FR-056 新增，后由 16px 下调对齐 SegmentFault 的观感）

复核结果：全部 16 项仍通过，无需改动任何勾选状态。

### 初次校验（第 1 轮）

初次生成时包含 1 处 `[NEEDS CLARIFICATION: 计数服务选型尚未确定]` 标记，
位于 FR-036。澄清阶段该功能被整体取消，标记随之移除。

### 与章程的符合性

对照 `.specify/memory/constitution.md`：

- **原则 I（最小可用优先）**：阅读次数功能在澄清阶段被取消，
  符合「先跑起来，有问题再补」的取向；本次范围收敛为纯前端改造，
  不引入任何外部服务依赖。
- **原则 V（显式非目标）**：「Assumptions」中的「无 Projects 栏目」
  与「无阅读次数」两条即显式非目标清单；「功能取舍」一条明确列出了
  被放弃的 AstroPaper 独有功能（归档页、动态 OG 图、编辑链接、
  分享按钮、图片放大预览）。
- **原则 II（不确定先确认）**：两轮澄清共 8 个问题，逐个以交互式选项提出，
  未擅自决定。
- **原则 IV（可交互选项 + 一次一问）**：澄清过程严格逐题进行，
  每次只确认一个问题。

### 已知取舍（已记录于 Assumptions）

放弃 AstroPaper 源码 fork 的上游同步优势，换取 Astro Micro 的视觉语言。
这是本次变更的既定代价，非疏漏。

整体替换后，旧的 `/posts/<slug>/` 地址将失效。因站点尚未对外发布，
用户明确按新项目对待，不做重定向。
