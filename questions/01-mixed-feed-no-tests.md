# 01: mixed-feed 插件没有 tests/ 目录

**What to build:** 给 `plugins/mixed-feed/` 补一套 `tests/*.test.mjs`，覆盖它的时间线合并逻辑。

台账键 `plugins_without_tests` 当前值是 `mixed-feed` —— 这是 Einfacht 接入当天（2026-10-31）
第一次测量就暴露的唯一测试缺口。其余 9 个插件都有 tests/。

**为什么挂这条**：本仓的插件是给主题消费的，任何一个缺测试就意味着
「它坏了没人知道」，而 CI 跑的是 `plugins/*/tests/*.test.mjs`，没有测试文件的插件
在 CI 里是**静默通过**的（0 个测试也算绿）。

**Settling:** `python3 -c "import glob,os,subprocess,sys;t=glob.glob('plugins/*/tests');f=glob.glob('plugins/*/tests/*.test.mjs');r=subprocess.run(['node','--test',*f]);sys.exit(0 if len(t)==10 and len(f)>=28 and r.returncode==0 else 1)"` -- rc=0 => all 10 plugins have runnable tests (`>=28` files) and pass; rc!=0 => test coverage gap or failure

**Status:** resolved
