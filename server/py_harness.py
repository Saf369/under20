import sys
import json
import io
import math
import re
import heapq
import bisect
import functools
import itertools
import collections
from collections import defaultdict, Counter, deque, OrderedDict
from typing import List, Optional, Dict, Set, Tuple, Any
import contextlib
import traceback
import signal


class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next


class RandomNode:
    def __init__(self, x: int, next=None, random=None):
        self.val = int(x)
        self.next = next
        self.random = random


class Node:
    def __init__(self, val=0, neighbors=None):
        self.val = val
        self.neighbors = neighbors if neighbors is not None else []


class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def build_list(arr):
    if not arr:
        return None
    dummy = ListNode(0)
    cur = dummy
    for v in arr:
        cur.next = ListNode(v)
        cur = cur.next
    return dummy.next


def serialize_list(head, limit=2000):
    res = []
    seen = set()
    cur = head
    while cur is not None:
        if id(cur) in seen:
            res.append("__CYCLE__")
            break
        seen.add(id(cur))
        res.append(cur.val)
        cur = cur.next
        if len(res) > limit:
            res.append("__TRUNCATED__")
            break
    return res


def build_list_cycle(spec):
    arr, pos = spec
    if not arr:
        return None
    nodes = [ListNode(v) for v in arr]
    for i in range(len(nodes) - 1):
        nodes[i].next = nodes[i + 1]
    if isinstance(pos, int) and 0 <= pos < len(nodes):
        nodes[-1].next = nodes[pos]
    return nodes[0]


def build_list_random(pairs):
    if not pairs:
        return None
    nodes = [RandomNode(p[0]) for p in pairs]
    for i in range(len(nodes) - 1):
        nodes[i].next = nodes[i + 1]
    for i, p in enumerate(pairs):
        if len(p) > 1 and p[1] is not None:
            nodes[i].random = nodes[p[1]]
    return nodes[0]


def serialize_list_random(head, orig_ids=None):
    if head is None:
        return []
    nodes = []
    idx_map = {}
    cur = head
    while cur is not None:
        if id(cur) in idx_map:
            break
        if orig_ids and id(cur) in orig_ids:
            raise ValueError("Returned node references original input list instead of deep copy")
        idx_map[id(cur)] = len(nodes)
        nodes.append(cur)
        cur = cur.next
    out = []
    for n in nodes:
        r_idx = idx_map[id(n.random)] if n.random is not None and id(n.random) in idx_map else None
        out.append([n.val, r_idx])
    return out


def build_tree(arr):
    if not arr or arr[0] is None:
        return None
    root = TreeNode(arr[0])
    q = deque([root])
    i = 1
    while q and i < len(arr):
        node = q.popleft()
        if i < len(arr) and arr[i] is not None:
            node.left = TreeNode(arr[i])
            q.append(node.left)
        i += 1
        if i < len(arr) and arr[i] is not None:
            node.right = TreeNode(arr[i])
            q.append(node.right)
        i += 1
    return root


def find_tree_node(root, val):
    if root is None:
        return None
    if root.val == val:
        return root
    return find_tree_node(root.left, val) or find_tree_node(root.right, val)


def serialize_tree(root):
    if root is None:
        return []
    res = []
    q = deque([root])
    while q:
        node = q.popleft()
        if node is None:
            res.append(None)
        else:
            res.append(node.val)
            q.append(node.left)
            q.append(node.right)
    while res and res[-1] is None:
        res.pop()
    return res


def build_graph(adj):
    if not adj:
        return None, set()
    nodes = [Node(i + 1) for i in range(len(adj))]
    for i, neighbors in enumerate(adj):
        nodes[i].neighbors = [nodes[n - 1] for n in neighbors]
    return nodes[0], {id(n) for n in nodes}


def serialize_graph(node, orig_ids=None):
    if node is None:
        return []
    visited = {}
    q = deque([node])
    while q:
        cur = q.popleft()
        if cur.val in visited:
            continue
        if orig_ids and id(cur) in orig_ids:
            raise ValueError("Returned graph contains original node references instead of deep copy")
        visited[cur.val] = cur
        for nb in cur.neighbors:
            if nb.val not in visited:
                q.append(nb)
    max_val = max(visited.keys())
    return [[nb.val for nb in visited[i].neighbors] if i in visited else [] for i in range(1, max_val + 1)]


def to_json_safe(val):
    if val is None or isinstance(val, (bool, int, float, str)):
        return val
    if isinstance(val, (list, tuple)):
        return [to_json_safe(x) for x in val]
    if isinstance(val, dict):
        return {str(k): to_json_safe(v) for k, v in val.items()}
    return str(val)


def convert_args(raw_args, param_types):
    converted = []
    tree_roots = []
    orig_ids = set()
    for idx, raw in enumerate(raw_args):
        ptype = param_types[idx] if param_types and idx < len(param_types) else "value"
        if ptype == "list":
            converted.append(build_list(raw))
        elif ptype == "list_array":
            converted.append([build_list(arr) for arr in (raw or [])])
        elif ptype == "list_cycle":
            converted.append(build_list_cycle(raw))
        elif ptype == "list_random":
            head = build_list_random(raw)
            cur = head
            while cur:
                orig_ids.add(id(cur))
                cur = cur.next
            converted.append(head)
        elif ptype == "tree":
            root = build_tree(raw)
            tree_roots.append(root)
            converted.append(root)
        elif ptype == "tree_node_val":
            target = None
            for r in tree_roots:
                target = find_tree_node(r, raw)
                if target is not None:
                    break
            converted.append(target)
        elif ptype == "graph":
            node, g_ids = build_graph(raw)
            orig_ids |= g_ids
            converted.append(node)
        else:
            converted.append(json.loads(json.dumps(raw)))
    return converted, orig_ids


def convert_return(res, converted_args, return_type, orig_ids):
    rtype = return_type or "value"
    if rtype == "list":
        return serialize_list(res)
    if rtype == "list_random":
        return serialize_list_random(res, orig_ids)
    if rtype == "tree":
        return serialize_tree(res)
    if rtype == "tree_node_val":
        return res.val if res is not None else None
    if rtype == "graph":
        return serialize_graph(res, orig_ids)
    if rtype == "void_arg0":
        return to_json_safe(converted_args[0])
    if rtype == "void_list_arg0":
        return serialize_list(converted_args[0])
    return to_json_safe(res)


class TimeoutException(Exception):
    pass


def timeout_handler(signum, frame):
    raise TimeoutException("Time Limit Exceeded (>2500ms)")


def main():
    payload = json.loads(sys.stdin.read())
    code = payload["code"]
    spec = payload["spec"]
    cases = payload["cases"]

    namespace = {
        "ListNode": ListNode,
        "TreeNode": TreeNode,
        "Node": Node,
        "RandomNode": RandomNode,
        "List": List,
        "Optional": Optional,
        "Dict": Dict,
        "Set": Set,
        "Tuple": Tuple,
        "Any": Any,
        "defaultdict": defaultdict,
        "Counter": Counter,
        "deque": deque,
        "OrderedDict": OrderedDict,
        "heapq": heapq,
        "bisect": bisect,
        "functools": functools,
        "itertools": itertools,
        "collections": collections,
        "math": math,
        "re": re,
    }

    # For copyRandomList, LeetCode uses Node(x, next, random); alias if needed
    if spec.get("paramTypes") and "list_random" in spec["paramTypes"]:
        namespace["Node"] = RandomNode

    try:
        exec(compile(code, "<user_code>", "exec"), namespace)
    except Exception as exc:
        print(json.dumps({
            "compileError": "".join(traceback.format_exception_only(type(exc), exc)).strip()
        }))
        return

    runner_kind = spec.get("runnerKind", "function")
    entry_name = spec["entryName"]
    param_types = spec.get("paramTypes") or []
    return_type = spec.get("returnType") or "value"

    def resolve_callable():
        if "Solution" in namespace and isinstance(namespace["Solution"], type):
            sol = namespace["Solution"]()
            if hasattr(sol, entry_name):
                return getattr(sol, entry_name)
        if entry_name in namespace and callable(namespace[entry_name]):
            return namespace[entry_name]
        raise AttributeError(f"Could not find `{entry_name}` in Solution class or module scope.")

    results = []
    for case in cases:
        buf = io.StringIO()
        start = __import__("time").perf_counter()
        timed_out = False
        err = None
        actual = None

        try:
            signal.signal(signal.SIGALRM, timeout_handler)
            signal.alarm(3)
            with contextlib.redirect_stdout(buf):
                if runner_kind == "class":
                    if entry_name not in namespace:
                        raise AttributeError(f"Class `{entry_name}` is not defined.")
                    cls = namespace[entry_name]
                    ops, op_args = case["input"]
                    instance = cls(*op_args[0])
                    out = [None]
                    for op, args in zip(ops[1:], op_args[1:]):
                        method = getattr(instance, op)
                        out.append(to_json_safe(method(*args)))
                    actual = out
                elif runner_kind == "codec_tree":
                    if entry_name not in namespace:
                        raise AttributeError(f"Class `{entry_name}` is not defined.")
                    codec = namespace[entry_name]()
                    root = build_tree(case["input"][0])
                    encoded = codec.serialize(root)
                    decoded = codec.deserialize(encoded)
                    actual = serialize_tree(decoded)
                elif runner_kind == "encode_decode":
                    if "Solution" in namespace and isinstance(namespace["Solution"], type):
                        obj = namespace["Solution"]()
                        encode_fn = getattr(obj, "encode")
                        decode_fn = getattr(obj, "decode")
                    else:
                        encode_fn = namespace["encode"]
                        decode_fn = namespace["decode"]
                    encoded = encode_fn(list(case["input"][0]))
                    actual = to_json_safe(decode_fn(encoded))
                else:
                    fn = resolve_callable()
                    c_args, orig_ids = convert_args(case["input"], param_types)
                    res = fn(*c_args)
                    actual = convert_return(res, c_args, return_type, orig_ids)
        except TimeoutException as te:
            timed_out = True
            err = str(te)
        except Exception as exc:
            err = "".join(traceback.format_exception_only(type(exc), exc)).strip()
        finally:
            signal.alarm(0)

        elapsed_ms = round((__import__("time").perf_counter() - start) * 1000, 2)
        results.append({
            "caseId": case["id"],
            "actual": actual,
            "stdout": buf.getvalue(),
            "error": err,
            "timedOut": timed_out,
            "runtimeMs": elapsed_ms,
        })

    print(json.dumps({"results": results}))


if __name__ == "__main__":
    main()
