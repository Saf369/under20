// NeetCode #4 (LC #49): Group Anagrams
// Category: Arrays & Hashing | Difficulty: Medium
// Solve Time: 15m 13s (Under 20 Min) | Language: cpp
// Saved at: 2026-12-14T16:52:22.519Z
class Solution {
public:
    vector<vector<string>> groupAnagrams(vector<string>& strs) {
        unordered_map<string,vector<string>> mp;
        for(int i=0;i<strs.size();i++){
            string s=strs[i];
            sort(s.begin(),s.end());
            mp[s].push_back(strs[i]);
        }
        vector<vector<string>> ans;
        for(auto it:mp){
            ans.push_back(it.second);
        }
        return ans;
    }
};
