---
title: "Stoma"
description: "重新思考 Python 中如何定义 HTTP 接口，实现 IDE 自动补全。"
date: 2026-12-03
tags: ["stoma", "projects"]
---

本文介绍自己开发的 Python 接口自动化测试框架，它实现了 IDE 自动联想请求和响应参数，解决了写自动化脚本时不得不一边打开接口文档，一边打开 IDE 的难题。

## 背景

---

我做了几年接口自动化测试工程师，写脚本时有一个痛点始终困扰着我，就是每次要调用一个复杂接口，或者要对响应断言，都不得不左边用浏览器打开接口文档，右边在 IDE 里写代码。

特别是一个项目结束后去做新项目，新项目需要调用之前项目的接口，回忆的噩梦更加苦不堪言。

举个例子，脚本需要调用查询用户接口：

```python
requests.get("https://api.example.com/api/v3/users")
```

这时候就会想，用户名参数是 `username` 还是 `userName`？`age` 类型是 `str` 还是 `int`？有没有 `email` 参数来着？为了确认，不得不打开接口文档。

断言响应，又要再次对着接口文档对比 JSON 层级：

```python
assert resp.json()["user"]["firstName"] == "John"
```

我就在想，接口文档写明了请求和响应，怎样才能让 IDE 感知到呢？

## Stoma

---

后来在工作中发现，用 [飞书开放接口 SDK](https://github.com/larksuite/oapi-sdk-python) 调用飞书接口实现自动化任务，比直接用 `requests` 调用顺畅得多。因为 SDK 里包含了接口的请求和响应参数，IDE 能自动联想（AI 也能更好地理解接口）。于是我想，只要像飞书这样，把接口文档封装成类型化的客户端，就可以解决我的难题了。

基于此，我开发了一个用于定义类型化 HTTP 接口的 Python 框架，把接口文档封装成类型化的客户端，效果就像飞书 SDK 那样。


> [!NOTE]
> GitHub 地址：[Stoma](https://github.com/dengmingcong/stoma)，技术实现受 [FastAPI](https://fastapi.tiangolo.com/) 启发。

### 定义接口

Stoma 的核心是「代码即协议」，接口定义是 Python 对象，利用 Python 类型系统实现 IDE 自动补全。

在 Stoma 里这样定义接口：

```python
from typing import Annotated
from pydantic import BaseModel, Field
from stoma import APIRoute, APIRouter, ResponseSpec, EmptyResponseSpec

class User(BaseModel):
    id: Annotated[int | None, Field(examples=[10])] = None
    """Example: 10"""

    username: Annotated[str | None, Field(examples=["theUser"])] = None
    """Example: 'theUser'"""

    first_name: Annotated[str | None, Field(alias="firstName", examples=["John"])] = None
    """Example: 'John'"""

router = APIRouter(prefix="/api/v3")

@router.get("/user/{username}")
class GetUserByName(APIRoute):
    """按用户名查询用户。"""

    username: str

    @property
    def on_200_application_json(self) -> ResponseSpec[User]:
        return ResponseSpec(
            status_code=200,
            media_type="application/json",
            expected_type=User,
        )

    @property
    def on_400(self) -> EmptyResponseSpec:
        return EmptyResponseSpec(
            status_code=400,
        )
```

- 接口定义包含了所有的请求参数，IDE 可以自动联想。
- 不止请求参数，Stoma 利用 Python 泛型特性定义了响应协议（`ResponseSpec`），每个 HTTP 状态码都有自己独立的、可静态推导的响应类型，IDE 同样可以自动联想。

### 调用接口

```python
from playwright.sync_api import sync_playwright

from stoma import Client

with sync_playwright() as p:
    ctx = p.request.new_context(base_url="https://petstore3.swagger.io")
    client = Client(context=ctx)

    endpoint = GetUserByName(username="user1")
    response = client.send(endpoint)
    user = response.expect(endpoint.on_200_application_json)
    assert user.username == "user1"
```

IDE 能自动联想请求参数以及指定状态码对应的响应参数，参数名写错了 IDE 也能立即通知用户。

<img style="border-radius: 8px;" src="https://raw.githubusercontent.com/dengmingcong/stoma/master/docs/assets/readme/autocomplete.gif" alt="IDE 自动联想接口参数" loading="lazy" decoding="async" />

### 底层是 Playwright

Stoma 底层基于 Playwright [APIRequestContext](https://playwright.dev/python/docs/api/class-apirequestcontext) 发送请求，Playwright 的全部特性（如 Cookie 持久化）都能正常使用，极大地扩展了 Stoma 的适用范围。

## 从规范生成接口

---

除了手写定义，Stoma 也可以从接口规范生成接口定义 —— 最常见的是 OpenAPI 规范，CLI 命令可以基于它生成全部接口代码，如：

```shell
stoma openapi.yaml -o petstore --prefix /api/v3
```

<img style="border-radius: 8px;" alt="stoma CLI 生成接口代码" src="https://raw.githubusercontent.com/dengmingcong/stoma/master/docs/assets/readme/cli.gif" loading="lazy" decoding="async" />

## 文档

---

完整文档见 GitHub 仓库 [Stoma](https://github.com/dengmingcong/stoma)。
