// NeetCode #3 (LC #1): Two Sum
// Category: Arrays & Hashing | Difficulty: Easy
// Solve Time: 2m 02s (Under 20 Min) | Language: cpp
// Saved at: 2026-12-14T16:32:46.966Z
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        int len=nums.size();
        int last=len-1;
        int las=last;
        for(int i=0;i<len;i++){
            for(int j=i+1;j<len;j++){
            if(nums[i]+nums[j]==target){
                return {i,j};
            }
            }
        }
        return {};
    }
};
