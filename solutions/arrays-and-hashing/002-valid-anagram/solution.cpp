// NeetCode #2 (LC #242): Valid Anagram
// Category: Arrays & Hashing | Difficulty: Easy
// Solve Time: 1m 41s (Under 20 Min) | Language: cpp
// Saved at: 2026-12-13T15:12:03.238Z
class Solution {
public:
    bool isAnagram(string s, string t) {
        if(s.size()!=t.size()){
            return false;
        }
        sort(s.begin(),s.end());
        sort(t.begin(),t.end());
        return s==t;
    }
};
