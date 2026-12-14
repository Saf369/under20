// NeetCode #5 (LC #347): Top K Frequent Elements
// Category: Arrays & Hashing | Difficulty: Medium
// Solve Time: 20m 00s (Under 20 Min) | Language: cpp
// Saved at: 2026-12-14T17:22:47.887Z
class Solution {
public:
    vector<int> topKFrequent(vector<int>& nums, int k) {
        unordered_map<int,int> mp;
        int count;
        for(int i=0;i<nums.size();i++){
            mp[nums[i]]++;
        }
        vector<int> ans;
                    while(ans.size()<k)
                    {
                        int maxfreq=0;
                        int maxNum=0;
        for(auto it:mp){
            if(it.second>maxfreq){
                maxfreq=it.second;
                maxNum=it.first;
            }
            
        }
                        ans.push_back(maxNum);
                        mp.erase(maxNum);
                    }
        return ans;
    }
};
