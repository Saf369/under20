// NeetCode #1 (LC #217): Contains Duplicate
// Category: Arrays & Hashing | Difficulty: Easy
// Solve Time: 0m 03s (Under 20 Min) | Language: cpp
// Saved at: 2026-12-13T14:59:08.838Z
class Solution {
public:
    bool containsDuplicate(vector<int>& nums) {
        int length=nums.size();
        vector<int> temp=nums;
        for(int i=0;i<length;i++){
            for(int j=i+1;j<length;j++){
                if(nums[i]==temp[j]){
                    return true;
                }
            }
              return false;
        }
        
    }
  
};
