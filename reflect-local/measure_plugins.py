"""Fact collector for My-Shirone-Plugins.

Measures plugin ecosystem shape: plugin count, plugin roster, test file count,
and test coverage gaps. Every fact's replay command executes verbatim under
check_facts_replay and prints the exact bare value on stdout.
"""

import os
import sys as _sys

_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_sys.path.insert(0, os.path.join(_ROOT, "zreflect"))
from facts import fact  # noqa: E402
from gate import module_meta  # noqa: E402

PLUGINS_DIR = os.path.join(_ROOT, "plugins")


def _plugin_dirs():
    """Return sorted top-level plugin directory names."""
    try:
        return sorted(
            n
            for n in os.listdir(PLUGINS_DIR)
            if os.path.isdir(os.path.join(PLUGINS_DIR, n)) and not n.startswith(".")
        )
    except OSError:
        return []


def _count_test_files():
    """Count *.test.mjs files under plugins/*/tests directories."""
    total = 0
    for name in _plugin_dirs():
        tests_dir = os.path.join(PLUGINS_DIR, name, "tests")
        if not os.path.isdir(tests_dir):
            continue
        for root, _dirs, files in os.walk(tests_dir):
            _ = root
            total += sum(1 for f in files if f.endswith(".test.mjs"))
    return total


def measure():
    """Collect measured plugin ecosystem facts."""
    dirs = _plugin_dirs()
    with_tests = [
        n for n in dirs if os.path.isdir(os.path.join(PLUGINS_DIR, n, "tests"))
    ]
    without = [n for n in dirs if n not in with_tests]

    return {
        "plugins": fact(
            len(dirs),
            (
                "python3 -c \"import os;print(len([n for n in os.listdir('plugins') "
                "if os.path.isdir(os.path.join('plugins',n)) and not n.startswith('.')]))\""
            ),
            "plugins/",
            "Top-level plugin directories",
        ),
        "plugin_names": fact(
            ",".join(dirs),
            (
                "python3 -c \"import os;print(','.join(sorted(n for n in os.listdir('plugins') "
                "if os.path.isdir(os.path.join('plugins',n)) and not n.startswith('.'))))\""
            ),
            "plugins/",
            "Sorted comma-separated plugin directory roster",
        ),
        "test_files": fact(
            _count_test_files(),
            (
                "python3 -c \"import os;print(sum(1 for n in os.listdir('plugins') "
                "if os.path.isdir(os.path.join('plugins',n,'tests')) "
                "for _,_,fs in os.walk(os.path.join('plugins',n,'tests')) "
                "for f in fs if f.endswith('.test.mjs')))\""
            ),
            "plugins/",
            "Total *.test.mjs test files under plugins/*/tests",
        ),
        "plugins_with_tests": fact(
            len(with_tests),
            (
                "python3 -c \"import os;print(len([n for n in os.listdir('plugins') "
                "if os.path.isdir(os.path.join('plugins',n,'tests'))]))\""
            ),
            "plugins/",
            "Plugins carrying a tests/ directory",
        ),
        "plugins_without_tests": fact(
            ",".join(without) or "none",
            (
                "python3 -c \"import os;print(','.join(sorted(n for n in os.listdir('plugins') "
                "if os.path.isdir(os.path.join('plugins',n)) and not n.startswith('.') "
                "and not os.path.isdir(os.path.join('plugins',n,'tests')))) or 'none')\""
            ),
            "plugins/",
            "Plugins missing a tests/ directory (none means full test coverage)",
        ),
    }


MODULE = module_meta(
    "My-Shirone-Plugins data layer",
    "measure plugin directories, test file count, and test coverage gaps",
    selftest=False,
)
