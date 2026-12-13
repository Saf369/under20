#pragma once

#include <algorithm>
#include <chrono>
#include <climits>
#include <cmath>
#include <cstdint>
#include <csignal>
#include <deque>
#include <functional>
#include <iostream>
#include <list>
#include <map>
#include <numeric>
#include <queue>
#include <set>
#include <sstream>
#include <stack>
#include <stdexcept>
#include <string>
#include <tuple>
#include <type_traits>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>
#include <unistd.h>

using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int x) : val(x), next(nullptr) {}
    ListNode(int x, ListNode* next) : val(x), next(next) {}
};

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode() : val(0), left(nullptr), right(nullptr) {}
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
    TreeNode(int x, TreeNode* left, TreeNode* right) : val(x), left(left), right(right) {}
};

#ifdef UNDER20_RANDOM_NODE
class Node {
public:
    int val;
    Node* next;
    Node* random;
    Node(int _val) : val(_val), next(nullptr), random(nullptr) {}
};
#else
class Node {
public:
    int val;
    vector<Node*> neighbors;
    Node() : val(0), neighbors(vector<Node*>()) {}
    Node(int _val) : val(_val), neighbors(vector<Node*>()) {}
    Node(int _val, vector<Node*> _neighbors) : val(_val), neighbors(_neighbors) {}
};
#endif

namespace under20 {

struct JsonVal {
    enum Type { Null, Bool, Number, String, Array, Object };
    Type type = Null;
    bool b = false;
    double num = 0.0;
    bool is_int = true;
    long long i = 0;
    string s;
    vector<JsonVal> arr;
    vector<pair<string, JsonVal>> obj;

    JsonVal() = default;
    JsonVal(nullptr_t) : type(Null) {}
    JsonVal(bool v) : type(Bool), b(v) {}
    JsonVal(int v) : type(Number), num(v), is_int(true), i(v) {}
    JsonVal(long long v) : type(Number), num((double)v), is_int(true), i(v) {}
    JsonVal(uint32_t v) : type(Number), num((double)v), is_int(true), i((long long)v) {}
    JsonVal(double v) : type(Number), num(v), is_int(false), i((long long)v) {}
    JsonVal(const string& v) : type(String), s(v) {}
    JsonVal(const char* v) : type(String), s(v ? v : "") {}
    static JsonVal make_array(vector<JsonVal> v = {}) {
        JsonVal j;
        j.type = Array;
        j.arr = std::move(v);
        return j;
    }
    static JsonVal make_object() {
        JsonVal j;
        j.type = Object;
        return j;
    }
    const JsonVal& get(const string& key) const {
        static JsonVal null_val;
        for (const auto& kv : obj) {
            if (kv.first == key) return kv.second;
        }
        return null_val;
    }
};

class JsonParser {
    const string& src;
    size_t pos = 0;

    void skip_ws() {
        while (pos < src.size() && (src[pos] == ' ' || src[pos] == '\n' || src[pos] == '\r' || src[pos] == '\t')) {
            ++pos;
        }
    }

    string parse_string() {
        ++pos; // '"'
        string out;
        while (pos < src.size()) {
            char c = src[pos++];
            if (c == '"') return out;
            if (c == '\\' && pos < src.size()) {
                char esc = src[pos++];
                switch (esc) {
                    case '"': out.push_back('"'); break;
                    case '\\': out.push_back('\\'); break;
                    case '/': out.push_back('/'); break;
                    case 'b': out.push_back('\b'); break;
                    case 'f': out.push_back('\f'); break;
                    case 'n': out.push_back('\n'); break;
                    case 'r': out.push_back('\r'); break;
                    case 't': out.push_back('\t'); break;
                    case 'u': {
                        if (pos + 4 <= src.size()) {
                            unsigned int cp = stoul(src.substr(pos, 4), nullptr, 16);
                            if (cp < 0x80) out.push_back((char)cp);
                            else if (cp < 0x800) {
                                out.push_back((char)(0xC0 | (cp >> 6)));
                                out.push_back((char)(0x80 | (cp & 0x3F)));
                            } else {
                                out.push_back((char)(0xE0 | (cp >> 12)));
                                out.push_back((char)(0x80 | ((cp >> 6) & 0x3F)));
                                out.push_back((char)(0x80 | (cp & 0x3F)));
                            }
                            pos += 4;
                        }
                        break;
                    }
                    default: out.push_back(esc); break;
                }
            } else {
                out.push_back(c);
            }
        }
        throw runtime_error("Unterminated JSON string");
    }

    JsonVal parse_number() {
        size_t start = pos;
        if (src[pos] == '-') ++pos;
        while (pos < src.size() && isdigit((unsigned char)src[pos])) ++pos;
        bool has_frac = false;
        if (pos < src.size() && src[pos] == '.') {
            has_frac = true;
            ++pos;
            while (pos < src.size() && isdigit((unsigned char)src[pos])) ++pos;
        }
        if (pos < src.size() && (src[pos] == 'e' || src[pos] == 'E')) {
            has_frac = true;
            ++pos;
            if (pos < src.size() && (src[pos] == '+' || src[pos] == '-')) ++pos;
            while (pos < src.size() && isdigit((unsigned char)src[pos])) ++pos;
        }
        string sub = src.substr(start, pos - start);
        if (!has_frac) {
            long long iv = stoll(sub);
            return JsonVal(iv);
        }
        return JsonVal(stod(sub));
    }

public:
    explicit JsonParser(const string& s) : src(s) {}

    JsonVal parse() {
        skip_ws();
        if (pos >= src.size()) throw runtime_error("Unexpected end of JSON");
        char c = src[pos];
        if (c == 'n') { pos += 4; return JsonVal(nullptr); }
        if (c == 't') { pos += 4; return JsonVal(true); }
        if (c == 'f') { pos += 5; return JsonVal(false); }
        if (c == '"') return JsonVal(parse_string());
        if (c == '[') {
            ++pos;
            JsonVal res = JsonVal::make_array();
            skip_ws();
            if (pos < src.size() && src[pos] == ']') { ++pos; return res; }
            while (pos < src.size()) {
                res.arr.push_back(parse());
                skip_ws();
                if (pos < src.size() && src[pos] == ',') { ++pos; continue; }
                if (pos < src.size() && src[pos] == ']') { ++pos; break; }
                throw runtime_error("Expected ',' or ']' in JSON array");
            }
            return res;
        }
        if (c == '{') {
            ++pos;
            JsonVal res = JsonVal::make_object();
            skip_ws();
            if (pos < src.size() && src[pos] == '}') { ++pos; return res; }
            while (pos < src.size()) {
                skip_ws();
                string key = parse_string();
                skip_ws();
                if (pos >= src.size() || src[pos] != ':') throw runtime_error("Expected ':'");
                ++pos;
                res.obj.emplace_back(std::move(key), parse());
                skip_ws();
                if (pos < src.size() && src[pos] == ',') { ++pos; continue; }
                if (pos < src.size() && src[pos] == '}') { ++pos; break; }
                throw runtime_error("Expected ',' or '}' in JSON object");
            }
            return res;
        }
        return parse_number();
    }
};

inline string dump_json(const JsonVal& v) {
    switch (v.type) {
        case JsonVal::Null: return "null";
        case JsonVal::Bool: return v.b ? "true" : "false";
        case JsonVal::Number: {
            if (v.is_int) return to_string(v.i);
            if (isnan(v.num) || isinf(v.num)) return "null";
            ostringstream oss;
            oss.precision(12);
            oss << v.num;
            return oss.str();
        }
        case JsonVal::String: {
            string out = "\"";
            for (unsigned char c : v.s) {
                switch (c) {
                    case '"': out += "\\\""; break;
                    case '\\': out += "\\\\"; break;
                    case '\b': out += "\\b"; break;
                    case '\f': out += "\\f"; break;
                    case '\n': out += "\\n"; break;
                    case '\r': out += "\\r"; break;
                    case '\t': out += "\\t"; break;
                    default:
                        if (c < 0x20) {
                            char buf[8];
                            snprintf(buf, sizeof(buf), "\\u%04x", c);
                            out += buf;
                        } else {
                            out.push_back((char)c);
                        }
                }
            }
            out.push_back('"');
            return out;
        }
        case JsonVal::Array: {
            string out = "[";
            for (size_t i = 0; i < v.arr.size(); ++i) {
                if (i > 0) out.push_back(',');
                out += dump_json(v.arr[i]);
            }
            out.push_back(']');
            return out;
        }
        case JsonVal::Object: {
            string out = "{";
            for (size_t i = 0; i < v.obj.size(); ++i) {
                if (i > 0) out.push_back(',');
                out += dump_json(JsonVal(v.obj[i].first));
                out.push_back(':');
                out += dump_json(v.obj[i].second);
            }
            out.push_back('}');
            return out;
        }
    }
    return "null";
}

// Data structure builders & serializers
inline ListNode* build_list(const JsonVal& j) {
    if (j.type != JsonVal::Array || j.arr.empty()) return nullptr;
    ListNode dummy(0);
    ListNode* cur = &dummy;
    for (const auto& el : j.arr) {
        cur->next = new ListNode((int)el.i);
        cur = cur->next;
    }
    return dummy.next;
}

inline ListNode* build_list_cycle(const JsonVal& j) {
    if (j.type != JsonVal::Array || j.arr.size() < 2) return nullptr;
    const auto& vals = j.arr[0];
    int pos = (int)j.arr[1].i;
    if (vals.type != JsonVal::Array || vals.arr.empty()) return nullptr;
    vector<ListNode*> nodes;
    for (const auto& el : vals.arr) nodes.push_back(new ListNode((int)el.i));
    for (size_t i = 0; i + 1 < nodes.size(); ++i) nodes[i]->next = nodes[i + 1];
    if (pos >= 0 && pos < (int)nodes.size()) {
        nodes.back()->next = nodes[pos];
    }
    return nodes[0];
}

inline JsonVal serialize_list(ListNode* head, size_t limit = 2000) {
    JsonVal res = JsonVal::make_array();
    unordered_set<const void*> seen;
    ListNode* cur = head;
    while (cur != nullptr) {
        if (seen.count(cur)) {
            res.arr.push_back(JsonVal("__CYCLE__"));
            break;
        }
        seen.insert(cur);
        res.arr.push_back(JsonVal(cur->val));
        cur = cur->next;
        if (res.arr.size() > limit) {
            res.arr.push_back(JsonVal("__TRUNCATED__"));
            break;
        }
    }
    return res;
}

inline TreeNode* build_tree(const JsonVal& j) {
    if (j.type != JsonVal::Array || j.arr.empty() || j.arr[0].type == JsonVal::Null) return nullptr;
    TreeNode* root = new TreeNode((int)j.arr[0].i);
    queue<TreeNode*> q;
    q.push(root);
    size_t i = 1;
    while (!q.empty() && i < j.arr.size()) {
        TreeNode* node = q.front();
        q.pop();
        if (i < j.arr.size() && j.arr[i].type != JsonVal::Null) {
            node->left = new TreeNode((int)j.arr[i].i);
            q.push(node->left);
        }
        ++i;
        if (i < j.arr.size() && j.arr[i].type != JsonVal::Null) {
            node->right = new TreeNode((int)j.arr[i].i);
            q.push(node->right);
        }
        ++i;
    }
    return root;
}

inline TreeNode* find_tree_node(TreeNode* root, int val) {
    if (!root) return nullptr;
    if (root->val == val) return root;
    TreeNode* l = find_tree_node(root->left, val);
    return l ? l : find_tree_node(root->right, val);
}

inline JsonVal serialize_tree(TreeNode* root) {
    JsonVal res = JsonVal::make_array();
    if (!root) return res;
    queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        TreeNode* node = q.front();
        q.pop();
        if (!node) {
            res.arr.push_back(JsonVal(nullptr));
        } else {
            res.arr.push_back(JsonVal(node->val));
            q.push(node->left);
            q.push(node->right);
        }
    }
    while (!res.arr.empty() && res.arr.back().type == JsonVal::Null) {
        res.arr.pop_back();
    }
    return res;
}

#ifdef UNDER20_RANDOM_NODE
inline Node* build_list_random(const JsonVal& j, unordered_set<const void*>& orig_ptrs) {
    if (j.type != JsonVal::Array || j.arr.empty()) return nullptr;
    vector<Node*> nodes;
    for (const auto& p : j.arr) {
        Node* n = new Node((int)p.arr[0].i);
        nodes.push_back(n);
        orig_ptrs.insert(n);
    }
    for (size_t i = 0; i + 1 < nodes.size(); ++i) nodes[i]->next = nodes[i + 1];
    for (size_t i = 0; i < j.arr.size(); ++i) {
        if (j.arr[i].arr.size() > 1 && j.arr[i].arr[1].type != JsonVal::Null) {
            int r_idx = (int)j.arr[i].arr[1].i;
            if (r_idx >= 0 && r_idx < (int)nodes.size()) nodes[i]->random = nodes[r_idx];
        }
    }
    return nodes[0];
}

inline JsonVal serialize_list_random(Node* head, const unordered_set<const void*>& orig_ptrs) {
    JsonVal out = JsonVal::make_array();
    if (!head) return out;
    vector<Node*> nodes;
    unordered_map<const Node*, int> idx_map;
    Node* cur = head;
    while (cur) {
        if (idx_map.count(cur)) break;
        if (orig_ptrs.count(cur)) {
            throw runtime_error("Returned node references original input list instead of deep copy");
        }
        idx_map[cur] = (int)nodes.size();
        nodes.push_back(cur);
        cur = cur->next;
    }
    for (Node* n : nodes) {
        JsonVal pair = JsonVal::make_array();
        pair.arr.push_back(JsonVal(n->val));
        if (n->random && idx_map.count(n->random)) {
            pair.arr.push_back(JsonVal(idx_map[n->random]));
        } else {
            pair.arr.push_back(JsonVal(nullptr));
        }
        out.arr.push_back(std::move(pair));
    }
    return out;
}
#else
inline Node* build_graph(const JsonVal& j, unordered_set<const void*>& orig_ptrs) {
    if (j.type != JsonVal::Array || j.arr.empty()) return nullptr;
    vector<Node*> nodes;
    for (size_t i = 0; i < j.arr.size(); ++i) {
        Node* n = new Node((int)(i + 1));
        nodes.push_back(n);
        orig_ptrs.insert(n);
    }
    for (size_t i = 0; i < j.arr.size(); ++i) {
        for (const auto& nb : j.arr[i].arr) {
            nodes[i]->neighbors.push_back(nodes[(size_t)(nb.i - 1)]);
        }
    }
    return nodes[0];
}

inline JsonVal serialize_graph(Node* node, const unordered_set<const void*>& orig_ptrs) {
    JsonVal out = JsonVal::make_array();
    if (!node) return out;
    map<int, Node*> visited;
    queue<Node*> q;
    q.push(node);
    while (!q.empty()) {
        Node* cur = q.front();
        q.pop();
        if (visited.count(cur->val)) continue;
        if (orig_ptrs.count(cur)) {
            throw runtime_error("Returned graph contains original node references instead of deep copy");
        }
        visited[cur->val] = cur;
        for (Node* nb : cur->neighbors) {
            if (!visited.count(nb->val)) q.push(nb);
        }
    }
    int max_val = visited.rbegin()->first;
    for (int i = 1; i <= max_val; ++i) {
        JsonVal row = JsonVal::make_array();
        if (visited.count(i)) {
            for (Node* nb : visited[i]->neighbors) row.arr.push_back(JsonVal(nb->val));
        }
        out.arr.push_back(std::move(row));
    }
    return out;
}
#endif

// Generic from_json / to_json
template <typename T>
struct JsonCodec;

template <>
struct JsonCodec<int> {
    static int from(const JsonVal& j, const string&, vector<TreeNode*>&, unordered_set<const void*>&) {
        return (int)j.i;
    }
    static JsonVal to(int v) { return JsonVal(v); }
};

template <>
struct JsonCodec<long long> {
    static long long from(const JsonVal& j, const string&, vector<TreeNode*>&, unordered_set<const void*>&) {
        return j.i;
    }
    static JsonVal to(long long v) { return JsonVal(v); }
};

template <>
struct JsonCodec<uint32_t> {
    static uint32_t from(const JsonVal& j, const string&, vector<TreeNode*>&, unordered_set<const void*>&) {
        return (uint32_t)j.i;
    }
    static JsonVal to(uint32_t v) { return JsonVal(v); }
};

template <>
struct JsonCodec<double> {
    static double from(const JsonVal& j, const string&, vector<TreeNode*>&, unordered_set<const void*>&) {
        return j.is_int ? (double)j.i : j.num;
    }
    static JsonVal to(double v) { return JsonVal(v); }
};

template <>
struct JsonCodec<bool> {
    static bool from(const JsonVal& j, const string&, vector<TreeNode*>&, unordered_set<const void*>&) {
        return j.b;
    }
    static JsonVal to(bool v) { return JsonVal(v); }
};

template <>
struct JsonCodec<char> {
    static char from(const JsonVal& j, const string&, vector<TreeNode*>&, unordered_set<const void*>&) {
        return j.s.empty() ? '\0' : j.s[0];
    }
    static JsonVal to(char v) { return JsonVal(string(1, v)); }
};

template <>
struct JsonCodec<string> {
    static string from(const JsonVal& j, const string&, vector<TreeNode*>&, unordered_set<const void*>&) {
        return j.s;
    }
    static JsonVal to(const string& v) { return JsonVal(v); }
};

template <typename T>
struct JsonCodec<vector<T>> {
    static vector<T> from(const JsonVal& j, const string& ptype, vector<TreeNode*>& roots, unordered_set<const void*>& orig_ptrs) {
        vector<T> res;
        res.reserve(j.arr.size());
        string inner_type = (ptype == "list_array") ? "list" : "value";
        for (const auto& el : j.arr) {
            res.push_back(JsonCodec<T>::from(el, inner_type, roots, orig_ptrs));
        }
        return res;
    }
    static JsonVal to(const vector<T>& v) {
        JsonVal out = JsonVal::make_array();
        out.arr.reserve(v.size());
        for (const auto& el : v) out.arr.push_back(JsonCodec<T>::to(el));
        return out;
    }
};

template <>
struct JsonCodec<ListNode*> {
    static ListNode* from(const JsonVal& j, const string& ptype, vector<TreeNode*>&, unordered_set<const void*>&) {
        if (ptype == "list_cycle") return build_list_cycle(j);
        return build_list(j);
    }
    static JsonVal to(ListNode* head) { return serialize_list(head); }
};

template <>
struct JsonCodec<TreeNode*> {
    static TreeNode* from(const JsonVal& j, const string& ptype, vector<TreeNode*>& roots, unordered_set<const void*>&) {
        if (ptype == "tree_node_val") {
            int target = (int)j.i;
            for (TreeNode* r : roots) {
                TreeNode* found = find_tree_node(r, target);
                if (found) return found;
            }
            return nullptr;
        }
        TreeNode* root = build_tree(j);
        roots.push_back(root);
        return root;
    }
    static JsonVal to(TreeNode* root) { return serialize_tree(root); }
};

#ifdef UNDER20_RANDOM_NODE
template <>
struct JsonCodec<Node*> {
    static Node* from(const JsonVal& j, const string&, vector<TreeNode*>&, unordered_set<const void*>& orig_ptrs) {
        return build_list_random(j, orig_ptrs);
    }
    static JsonVal to(Node* head, const unordered_set<const void*>& orig_ptrs) {
        return serialize_list_random(head, orig_ptrs);
    }
};
#else
template <>
struct JsonCodec<Node*> {
    static Node* from(const JsonVal& j, const string&, vector<TreeNode*>&, unordered_set<const void*>& orig_ptrs) {
        return build_graph(j, orig_ptrs);
    }
    static JsonVal to(Node* node, const unordered_set<const void*>& orig_ptrs) {
        return serialize_graph(node, orig_ptrs);
    }
};
#endif

template <typename Ret>
JsonVal serialize_result(Ret&& val, const string& rtype, const unordered_set<const void*>& orig_ptrs) {
    using D = decay_t<Ret>;
    if constexpr (is_same_v<D, TreeNode*>) {
        if (rtype == "tree_node_val") {
            return val ? JsonVal(val->val) : JsonVal(nullptr);
        }
        return serialize_tree(val);
    } else if constexpr (is_same_v<D, Node*>) {
        return JsonCodec<Node*>::to(val, orig_ptrs);
    } else {
        return JsonCodec<D>::to(val);
    }
}

// Function traits for Solution member functions
template <typename Fn>
struct MemFnTraits;

template <typename C, typename Ret, typename... Args>
struct MemFnTraits<Ret (C::*)(Args...)> {
    using Return = Ret;
    using Tuple = tuple<decay_t<Args>...>;
};

template <typename C, typename Ret, typename... Args>
struct MemFnTraits<Ret (C::*)(Args...) const> {
    using Return = Ret;
    using Tuple = tuple<decay_t<Args>...>;
};

template <typename Tuple, size_t... Is>
Tuple parse_args_impl(const JsonVal& input, const vector<string>& ptypes, vector<TreeNode*>& roots, unordered_set<const void*>& orig_ptrs, index_sequence<Is...>) {
    return Tuple{
        JsonCodec<tuple_element_t<Is, Tuple>>::from(
            input.arr[Is],
            Is < ptypes.size() ? ptypes[Is] : string("value"),
            roots,
            orig_ptrs
        )...
    };
}

template <typename MemFn, typename Obj>
JsonVal invoke_member(Obj& obj, MemFn fn, const JsonVal& input, const vector<string>& ptypes, const string& rtype) {
    using Traits = MemFnTraits<MemFn>;
    using Tuple = typename Traits::Tuple;
    using Ret = typename Traits::Return;
    constexpr size_t N = tuple_size_v<Tuple>;
    if (input.type != JsonVal::Array || input.arr.size() < N) {
        throw runtime_error("Test case argument count mismatch");
    }
    vector<TreeNode*> roots;
    unordered_set<const void*> orig_ptrs;
    Tuple args = parse_args_impl<Tuple>(input, ptypes, roots, orig_ptrs, make_index_sequence<N>{});

    if constexpr (is_void_v<Ret>) {
        apply([&](auto&... a) { (obj.*fn)(a...); }, args);
        if constexpr (N > 0) {
            if (rtype == "void_list_arg0") {
                if constexpr (is_same_v<tuple_element_t<0, Tuple>, ListNode*>) {
                    return serialize_list(get<0>(args));
                }
            }
            return JsonCodec<tuple_element_t<0, Tuple>>::to(get<0>(args));
        }
        return JsonVal(nullptr);
    } else {
        Ret res = apply([&](auto&... a) { return (obj.*fn)(a...); }, args);
        return serialize_result(res, rtype, orig_ptrs);
    }
}

} // namespace under20
