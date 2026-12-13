export const CPP_STARTERS: Record<number, string> = {
  // 1. Arrays & Hashing (1-9)
  1: `class Solution {\npublic:\n    bool containsDuplicate(vector<int>& nums) {\n        \n    }\n};`,
  2: `class Solution {\npublic:\n    bool isAnagram(string s, string t) {\n        \n    }\n};`,
  3: `class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        \n    }\n};`,
  4: `class Solution {\npublic:\n    vector<vector<string>> groupAnagrams(vector<string>& strs) {\n        \n    }\n};`,
  5: `class Solution {\npublic:\n    vector<int> topKFrequent(vector<int>& nums, int k) {\n        \n    }\n};`,
  6: `class Solution {\npublic:\n    string encode(vector<string>& strs) {\n        \n    }\n\n    vector<string> decode(string s) {\n        \n    }\n};`,
  7: `class Solution {\npublic:\n    vector<int> productExceptSelf(vector<int>& nums) {\n        \n    }\n};`,
  8: `class Solution {\npublic:\n    bool isValidSudoku(vector<vector<char>>& board) {\n        \n    }\n};`,
  9: `class Solution {\npublic:\n    int longestConsecutive(vector<int>& nums) {\n        \n    }\n};`,

  // 2. Two Pointers (10-14)
  10: `class Solution {\npublic:\n    bool isPalindrome(string s) {\n        \n    }\n};`,
  11: `class Solution {\npublic:\n    vector<int> twoSum(vector<int>& numbers, int target) {\n        \n    }\n};`,
  12: `class Solution {\npublic:\n    vector<vector<int>> threeSum(vector<int>& nums) {\n        \n    }\n};`,
  13: `class Solution {\npublic:\n    int maxArea(vector<int>& height) {\n        \n    }\n};`,
  14: `class Solution {\npublic:\n    int trap(vector<int>& height) {\n        \n    }\n};`,

  // 3. Sliding Window (15-20)
  15: `class Solution {\npublic:\n    int maxProfit(vector<int>& prices) {\n        \n    }\n};`,
  16: `class Solution {\npublic:\n    int lengthOfLongestSubstring(string s) {\n        \n    }\n};`,
  17: `class Solution {\npublic:\n    int characterReplacement(string s, int k) {\n        \n    }\n};`,
  18: `class Solution {\npublic:\n    bool checkInclusion(string s1, string s2) {\n        \n    }\n};`,
  19: `class Solution {\npublic:\n    string minWindow(string s, string t) {\n        \n    }\n};`,
  20: `class Solution {\npublic:\n    vector<int> maxSlidingWindow(vector<int>& nums, int k) {\n        \n    }\n};`,

  // 4. Stack (21-27)
  21: `class Solution {\npublic:\n    bool isValid(string s) {\n        \n    }\n};`,
  22: `class MinStack {\npublic:\n    MinStack() {\n        \n    }\n    \n    void push(int val) {\n        \n    }\n    \n    void pop() {\n        \n    }\n    \n    int top() {\n        \n    }\n    \n    int getMin() {\n        \n    }\n};`,
  23: `class Solution {\npublic:\n    int evalRPN(vector<string>& tokens) {\n        \n    }\n};`,
  24: `class Solution {\npublic:\n    vector<string> generateParenthesis(int n) {\n        \n    }\n};`,
  25: `class Solution {\npublic:\n    vector<int> dailyTemperatures(vector<int>& temperatures) {\n        \n    }\n};`,
  26: `class Solution {\npublic:\n    int carFleet(int target, vector<int>& position, vector<int>& speed) {\n        \n    }\n};`,
  27: `class Solution {\npublic:\n    int largestRectangleArea(vector<int>& heights) {\n        \n    }\n};`,

  // 5. Binary Search (28-34)
  28: `class Solution {\npublic:\n    int search(vector<int>& nums, int target) {\n        \n    }\n};`,
  29: `class Solution {\npublic:\n    bool searchMatrix(vector<vector<int>>& matrix, int target) {\n        \n    }\n};`,
  30: `class Solution {\npublic:\n    int minEatingSpeed(vector<int>& piles, int h) {\n        \n    }\n};`,
  31: `class Solution {\npublic:\n    int findMin(vector<int>& nums) {\n        \n    }\n};`,
  32: `class Solution {\npublic:\n    int search(vector<int>& nums, int target) {\n        \n    }\n};`,
  33: `class TimeMap {\npublic:\n    TimeMap() {\n        \n    }\n    \n    void set(string key, string value, int timestamp) {\n        \n    }\n    \n    string get(string key, int timestamp) {\n        \n    }\n};`,
  34: `class Solution {\npublic:\n    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {\n        \n    }\n};`,

  // 6. Linked List (35-45)
  35: `class Solution {\npublic:\n    ListNode* reverseList(ListNode* head) {\n        \n    }\n};`,
  36: `class Solution {\npublic:\n    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {\n        \n    }\n};`,
  37: `class Solution {\npublic:\n    void reorderList(ListNode* head) {\n        \n    }\n};`,
  38: `class Solution {\npublic:\n    ListNode* removeNthFromEnd(ListNode* head, int n) {\n        \n    }\n};`,
  39: `class Solution {\npublic:\n    Node* copyRandomList(Node* head) {\n        \n    }\n};`,
  40: `class Solution {\npublic:\n    ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {\n        \n    }\n};`,
  41: `class Solution {\npublic:\n    bool hasCycle(ListNode* head) {\n        \n    }\n};`,
  42: `class Solution {\npublic:\n    int findDuplicate(vector<int>& nums) {\n        \n    }\n};`,
  43: `class LRUCache {\npublic:\n    LRUCache(int capacity) {\n        \n    }\n    \n    int get(int key) {\n        \n    }\n    \n    void put(int key, int value) {\n        \n    }\n};`,
  44: `class Solution {\npublic:\n    ListNode* mergeKLists(vector<ListNode*>& lists) {\n        \n    }\n};`,
  45: `class Solution {\npublic:\n    ListNode* reverseKGroup(ListNode* head, int k) {\n        \n    }\n};`,

  // 7. Trees (46-60)
  46: `class Solution {\npublic:\n    TreeNode* invertTree(TreeNode* root) {\n        \n    }\n};`,
  47: `class Solution {\npublic:\n    int maxDepth(TreeNode* root) {\n        \n    }\n};`,
  48: `class Solution {\npublic:\n    int diameterOfBinaryTree(TreeNode* root) {\n        \n    }\n};`,
  49: `class Solution {\npublic:\n    bool isBalanced(TreeNode* root) {\n        \n    }\n};`,
  50: `class Solution {\npublic:\n    bool isSameTree(TreeNode* p, TreeNode* q) {\n        \n    }\n};`,
  51: `class Solution {\npublic:\n    bool isSubtree(TreeNode* root, TreeNode* subRoot) {\n        \n    }\n};`,
  52: `class Solution {\npublic:\n    TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {\n        \n    }\n};`,
  53: `class Solution {\npublic:\n    vector<vector<int>> levelOrder(TreeNode* root) {\n        \n    }\n};`,
  54: `class Solution {\npublic:\n    vector<int> rightSideView(TreeNode* root) {\n        \n    }\n};`,
  55: `class Solution {\npublic:\n    int goodNodes(TreeNode* root) {\n        \n    }\n};`,
  56: `class Solution {\npublic:\n    bool isValidBST(TreeNode* root) {\n        \n    }\n};`,
  57: `class Solution {\npublic:\n    int kthSmallest(TreeNode* root, int k) {\n        \n    }\n};`,
  58: `class Solution {\npublic:\n    TreeNode* buildTree(vector<int>& preorder, vector<int>& inorder) {\n        \n    }\n};`,
  59: `class Solution {\npublic:\n    int maxPathSum(TreeNode* root) {\n        \n    }\n};`,
  60: `class Codec {\npublic:\n    string serialize(TreeNode* root) {\n        \n    }\n\n    TreeNode* deserialize(string data) {\n        \n    }\n};`,

  // 8. Tries (61-63)
  61: `class Trie {\npublic:\n    Trie() {\n        \n    }\n    \n    void insert(string word) {\n        \n    }\n    \n    bool search(string word) {\n        \n    }\n    \n    bool startsWith(string prefix) {\n        \n    }\n};`,
  62: `class WordDictionary {\npublic:\n    WordDictionary() {\n        \n    }\n    \n    void addWord(string word) {\n        \n    }\n    \n    bool search(string word) {\n        \n    }\n};`,
  63: `class Solution {\npublic:\n    vector<string> findWords(vector<vector<char>>& board, vector<string>& words) {\n        \n    }\n};`,

  // 9. Heap / Priority Queue (64-70)
  64: `class KthLargest {\npublic:\n    KthLargest(int k, vector<int>& nums) {\n        \n    }\n    \n    int add(int val) {\n        \n    }\n};`,
  65: `class Solution {\npublic:\n    int lastStoneWeight(vector<int>& stones) {\n        \n    }\n};`,
  66: `class Solution {\npublic:\n    vector<vector<int>> kClosest(vector<vector<int>>& points, int k) {\n        \n    }\n};`,
  67: `class Solution {\npublic:\n    int findKthLargest(vector<int>& nums, int k) {\n        \n    }\n};`,
  68: `class Solution {\npublic:\n    int leastInterval(vector<char>& tasks, int n) {\n        \n    }\n};`,
  69: `class Twitter {\npublic:\n    Twitter() {\n        \n    }\n    \n    void postTweet(int userId, int tweetId) {\n        \n    }\n    \n    vector<int> getNewsFeed(int userId) {\n        \n    }\n    \n    void follow(int followerId, int followeeId) {\n        \n    }\n    \n    void unfollow(int followerId, int followeeId) {\n        \n    }\n};`,
  70: `class MedianFinder {\npublic:\n    MedianFinder() {\n        \n    }\n    \n    void addNum(int num) {\n        \n    }\n    \n    double findMedian() {\n        \n    }\n};`,

  // 10. Backtracking (71-79)
  71: `class Solution {\npublic:\n    vector<vector<int>> subsets(vector<int>& nums) {\n        \n    }\n};`,
  72: `class Solution {\npublic:\n    vector<vector<int>> combinationSum(vector<int>& candidates, int target) {\n        \n    }\n};`,
  73: `class Solution {\npublic:\n    vector<vector<int>> permute(vector<int>& nums) {\n        \n    }\n};`,
  74: `class Solution {\npublic:\n    vector<vector<int>> subsetsWithDup(vector<int>& nums) {\n        \n    }\n};`,
  75: `class Solution {\npublic:\n    vector<vector<int>> combinationSum2(vector<int>& candidates, int target) {\n        \n    }\n};`,
  76: `class Solution {\npublic:\n    bool exist(vector<vector<char>>& board, string word) {\n        \n    }\n};`,
  77: `class Solution {\npublic:\n    vector<vector<string>> partition(string s) {\n        \n    }\n};`,
  78: `class Solution {\npublic:\n    vector<string> letterCombinations(string digits) {\n        \n    }\n};`,
  79: `class Solution {\npublic:\n    vector<vector<string>> solveNQueens(int n) {\n        \n    }\n};`,

  // 11. Graphs (80-92)
  80: `class Solution {\npublic:\n    int numIslands(vector<vector<char>>& grid) {\n        \n    }\n};`,
  81: `class Solution {\npublic:\n    int maxAreaOfIsland(vector<vector<int>>& grid) {\n        \n    }\n};`,
  82: `class Solution {\npublic:\n    Node* cloneGraph(Node* node) {\n        \n    }\n};`,
  83: `class Solution {\npublic:\n    void wallsAndGates(vector<vector<int>>& rooms) {\n        \n    }\n};`,
  84: `class Solution {\npublic:\n    int orangesRotting(vector<vector<int>>& grid) {\n        \n    }\n};`,
  85: `class Solution {\npublic:\n    vector<vector<int>> pacificAtlantic(vector<vector<int>>& heights) {\n        \n    }\n};`,
  86: `class Solution {\npublic:\n    void solve(vector<vector<char>>& board) {\n        \n    }\n};`,
  87: `class Solution {\npublic:\n    bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {\n        \n    }\n};`,
  88: `class Solution {\npublic:\n    vector<int> findOrder(int numCourses, vector<vector<int>>& prerequisites) {\n        \n    }\n};`,
  89: `class Solution {\npublic:\n    bool validTree(int n, vector<vector<int>>& edges) {\n        \n    }\n};`,
  90: `class Solution {\npublic:\n    int countComponents(int n, vector<vector<int>>& edges) {\n        \n    }\n};`,
  91: `class Solution {\npublic:\n    vector<int> findRedundantConnection(vector<vector<int>>& edges) {\n        \n    }\n};`,
  92: `class Solution {\npublic:\n    int ladderLength(string beginWord, string endWord, vector<string>& wordList) {\n        \n    }\n};`,

  // 12. Advanced Graphs (93-98)
  93: `class Solution {\npublic:\n    vector<string> findItinerary(vector<vector<string>>& tickets) {\n        \n    }\n};`,
  94: `class Solution {\npublic:\n    int minCostConnectPoints(vector<vector<int>>& points) {\n        \n    }\n};`,
  95: `class Solution {\npublic:\n    int networkDelayTime(vector<vector<int>>& times, int n, int k) {\n        \n    }\n};`,
  96: `class Solution {\npublic:\n    int swimInWater(vector<vector<int>>& grid) {\n        \n    }\n};`,
  97: `class Solution {\npublic:\n    string alienOrder(vector<string>& words) {\n        \n    }\n};`,
  98: `class Solution {\npublic:\n    int findCheapestPrice(int n, vector<vector<int>>& flights, int src, int dst, int k) {\n        \n    }\n};`,

  // 13. 1-D Dynamic Programming (99-110)
  99: `class Solution {\npublic:\n    int climbStairs(int n) {\n        \n    }\n};`,
  100: `class Solution {\npublic:\n    int minCostClimbingStairs(vector<int>& cost) {\n        \n    }\n};`,
  101: `class Solution {\npublic:\n    int rob(vector<int>& nums) {\n        \n    }\n};`,
  102: `class Solution {\npublic:\n    int rob(vector<int>& nums) {\n        \n    }\n};`,
  103: `class Solution {\npublic:\n    string longestPalindrome(string s) {\n        \n    }\n};`,
  104: `class Solution {\npublic:\n    int countSubstrings(string s) {\n        \n    }\n};`,
  105: `class Solution {\npublic:\n    int numDecodings(string s) {\n        \n    }\n};`,
  106: `class Solution {\npublic:\n    int coinChange(vector<int>& coins, int amount) {\n        \n    }\n};`,
  107: `class Solution {\npublic:\n    int maxProduct(vector<int>& nums) {\n        \n    }\n};`,
  108: `class Solution {\npublic:\n    bool wordBreak(string s, vector<string>& wordDict) {\n        \n    }\n};`,
  109: `class Solution {\npublic:\n    int lengthOfLIS(vector<int>& nums) {\n        \n    }\n};`,
  110: `class Solution {\npublic:\n    bool canPartition(vector<int>& nums) {\n        \n    }\n};`,

  // 14. 2-D Dynamic Programming (111-121)
  111: `class Solution {\npublic:\n    int uniquePaths(int m, int n) {\n        \n    }\n};`,
  112: `class Solution {\npublic:\n    int longestCommonSubsequence(string text1, string text2) {\n        \n    }\n};`,
  113: `class Solution {\npublic:\n    int maxProfit(vector<int>& prices) {\n        \n    }\n};`,
  114: `class Solution {\npublic:\n    int change(int amount, vector<int>& coins) {\n        \n    }\n};`,
  115: `class Solution {\npublic:\n    int findTargetSumWays(vector<int>& nums, int target) {\n        \n    }\n};`,
  116: `class Solution {\npublic:\n    bool isInterleave(string s1, string s2, string s3) {\n        \n    }\n};`,
  117: `class Solution {\npublic:\n    int longestIncreasingPath(vector<vector<int>>& matrix) {\n        \n    }\n};`,
  118: `class Solution {\npublic:\n    int numDistinct(string s, string t) {\n        \n    }\n};`,
  119: `class Solution {\npublic:\n    int minDistance(string word1, string word2) {\n        \n    }\n};`,
  120: `class Solution {\npublic:\n    int maxCoins(vector<int>& nums) {\n        \n    }\n};`,
  121: `class Solution {\npublic:\n    bool isMatch(string s, string p) {\n        \n    }\n};`,

  // 15. Greedy (122-129)
  122: `class Solution {\npublic:\n    int maxSubArray(vector<int>& nums) {\n        \n    }\n};`,
  123: `class Solution {\npublic:\n    bool canJump(vector<int>& nums) {\n        \n    }\n};`,
  124: `class Solution {\npublic:\n    int jump(vector<int>& nums) {\n        \n    }\n};`,
  125: `class Solution {\npublic:\n    int canCompleteCircuit(vector<int>& gas, vector<int>& cost) {\n        \n    }\n};`,
  126: `class Solution {\npublic:\n    bool isNStraightHand(vector<int>& hand, int groupSize) {\n        \n    }\n};`,
  127: `class Solution {\npublic:\n    bool mergeTriplets(vector<vector<int>>& triplets, vector<int>& target) {\n        \n    }\n};`,
  128: `class Solution {\npublic:\n    vector<int> partitionLabels(string s) {\n        \n    }\n};`,
  129: `class Solution {\npublic:\n    bool checkValidString(string s) {\n        \n    }\n};`,

  // 16. Intervals (130-135)
  130: `class Solution {\npublic:\n    vector<vector<int>> insert(vector<vector<int>>& intervals, vector<int>& newInterval) {\n        \n    }\n};`,
  131: `class Solution {\npublic:\n    vector<vector<int>> merge(vector<vector<int>>& intervals) {\n        \n    }\n};`,
  132: `class Solution {\npublic:\n    int eraseOverlapIntervals(vector<vector<int>>& intervals) {\n        \n    }\n};`,
  133: `class Solution {\npublic:\n    bool canAttendMeetings(vector<vector<int>>& intervals) {\n        \n    }\n};`,
  134: `class Solution {\npublic:\n    int minMeetingRooms(vector<vector<int>>& intervals) {\n        \n    }\n};`,
  135: `class Solution {\npublic:\n    vector<int> minInterval(vector<vector<int>>& intervals, vector<int>& queries) {\n        \n    }\n};`,

  // 17. Math & Geometry (136-143)
  136: `class Solution {\npublic:\n    void rotate(vector<vector<int>>& matrix) {\n        \n    }\n};`,
  137: `class Solution {\npublic:\n    vector<int> spiralOrder(vector<vector<int>>& matrix) {\n        \n    }\n};`,
  138: `class Solution {\npublic:\n    void setZeroes(vector<vector<int>>& matrix) {\n        \n    }\n};`,
  139: `class Solution {\npublic:\n    bool isHappy(int n) {\n        \n    }\n};`,
  140: `class Solution {\npublic:\n    vector<int> plusOne(vector<int>& digits) {\n        \n    }\n};`,
  141: `class Solution {\npublic:\n    double myPow(double x, int n) {\n        \n    }\n};`,
  142: `class Solution {\npublic:\n    string multiply(string num1, string num2) {\n        \n    }\n};`,
  143: `class DetectSquares {\npublic:\n    DetectSquares() {\n        \n    }\n    \n    void add(vector<int> point) {\n        \n    }\n    \n    int count(vector<int> point) {\n        \n    }\n};`,

  // 18. Bit Manipulation (144-150)
  144: `class Solution {\npublic:\n    int singleNumber(vector<int>& nums) {\n        \n    }\n};`,
  145: `class Solution {\npublic:\n    int hammingWeight(uint32_t n) {\n        \n    }\n};`,
  146: `class Solution {\npublic:\n    vector<int> countBits(int n) {\n        \n    }\n};`,
  147: `class Solution {\npublic:\n    uint32_t reverseBits(uint32_t n) {\n        \n    }\n};`,
  148: `class Solution {\npublic:\n    int missingNumber(vector<int>& nums) {\n        \n    }\n};`,
  149: `class Solution {\npublic:\n    int getSum(int a, int b) {\n        \n    }\n};`,
  150: `class Solution {\npublic:\n    int reverse(int x) {\n        \n    }\n};`,
};
