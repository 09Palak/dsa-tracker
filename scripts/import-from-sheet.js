/**
 * Direct import script for Google Sheet data
 * This script parses the spreadsheet structure and imports questions directly
 */

const fs = require('fs').promises;
const path = require('path');

// Data file path
const DATA_FILE = path.join(__dirname, '..', 'server', 'data', 'questions.json');
const DATA_DIR = path.join(__dirname, '..', 'server', 'data');

// Spreadsheet data structure:
// Column A: Pattern (Topic)
// Column B: Question Name
// Column C: Link 1 (Question Link)
// Column D: Link 2
// Column E: Link 3

const spreadsheetData = [
  // Pattern 1: Two Pointers
  { pattern: "Two Pointers", question: "Pair with Target Sum (easy)", link: "https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/description/" },
  { pattern: "Two Pointers", question: "Rearrange 0 and 1", link: "https://www.geeksforgeeks.org/problems/segregate-0s-and-1s5106/1" },
  { pattern: "Two Pointers", question: "Remove Duplicates (easy)", link: "https://leetcode.com/problems/remove-duplicates-from-sorted-list/" },
  { pattern: "Two Pointers", question: "Squaring a Sorted Array (easy)", link: "https://leetcode.com/problems/squares-of-a-sorted-array/" },
  { pattern: "Two Pointers", question: "Triplet Sum to Zero (medium)", link: "https://leetcode.com/problems/3sum/" },
  { pattern: "Two Pointers", question: "Triplet Sum Close to Target (medium)", link: "https://leetcode.com/problems/3sum-closest/" },
  { pattern: "Two Pointers", question: "Triplets with Smaller Sum (medium)", link: "https://www.geeksforgeeks.org/problems/count-triplets-with-sum-smaller-than-x5549/1" },
  { pattern: "Two Pointers", question: "Subarrays with Product Less than a Target (medium)", link: "https://leetcode.com/problems/subarray-product-less-than-k/" },
  { pattern: "Two Pointers", question: "Dutch National Flag Problem (medium)", link: "https://leetcode.com/problems/sort-colors/description/" },
  { pattern: "Two Pointers", question: "Problem Challenge 1: Quadruple Sum to Target (medium)", link: "https://leetcode.com/problems/4sum/" },
  { pattern: "Two Pointers", question: "Problem Challenge 2: Comparing Strings containing Backspaces (medium)", link: "https://leetcode.com/problems/backspace-string-compare/" },
  { pattern: "Two Pointers", question: "Problem Challenge 3: Minimum Window Sort (medium)", link: "https://leetcode.com/problems/shortest-unsorted-continuous-subarray/" },
  
  // Pattern 2: Fast & Slow pointers
  { pattern: "Fast & Slow Pointers", question: "LinkedList Cycle (easy)", link: "https://leetcode.com/problems/linked-list-cycle/" },
  { pattern: "Fast & Slow Pointers", question: "Start of LinkedList Cycle (medium)", link: "https://leetcode.com/problems/linked-list-cycle-ii/" },
  { pattern: "Fast & Slow Pointers", question: "Happy Number (medium)", link: "https://leetcode.com/problems/happy-number/" },
  { pattern: "Fast & Slow Pointers", question: "Find the Duplicate Number", link: "https://leetcode.com/problems/find-the-duplicate-number/description/" },
  { pattern: "Fast & Slow Pointers", question: "Middle of the LinkedList (easy)", link: "https://leetcode.com/problems/middle-of-the-linked-list/" },
  { pattern: "Fast & Slow Pointers", question: "Problem Challenge 1: Palindrome LinkedList (medium)", link: "https://leetcode.com/problems/palindrome-linked-list/" },
  { pattern: "Fast & Slow Pointers", question: "Problem Challenge 2: Rearrange a LinkedList (medium)", link: "https://leetcode.com/problems/reorder-list/" },
  
  // Pattern 3: Sliding Window
  { pattern: "Sliding Window", question: "Maximum Sum Subarray of Size K (easy)", link: "https://leetcode.com/problems/maximum-average-subarray-i/" },
  { pattern: "Sliding Window", question: "Smallest Subarray with a given sum (easy)", link: "https://leetcode.com/problems/minimum-size-subarray-sum/" },
  { pattern: "Sliding Window", question: "Longest Substring with K Distinct Characters (medium)", link: "https://leetcode.com/problems/longest-substring-with-at-most-k-distinct-characters/" },
  { pattern: "Sliding Window", question: "Fruits into Baskets (medium)", link: "https://leetcode.com/problems/fruit-into-baskets/" },
  { pattern: "Sliding Window", question: "No-repeat Substring (medium)", link: "https://leetcode.com/problems/longest-substring-without-repeating-characters/" },
  { pattern: "Sliding Window", question: "Longest Substring with Same Letters after Replacement (hard)", link: "https://leetcode.com/problems/longest-repeating-character-replacement/" },
  { pattern: "Sliding Window", question: "Longest Subarray with Ones after Replacement (hard)", link: "https://leetcode.com/problems/max-consecutive-ones-iii/" },
  { pattern: "Sliding Window", question: "Problem Challenge 1: Permutation in a String (hard)", link: "https://leetcode.com/problems/permutation-in-string/" },
  { pattern: "Sliding Window", question: "Problem Challenge 2: String Anagrams (hard)", link: "https://leetcode.com/problems/find-all-anagrams-in-a-string/" },
  { pattern: "Sliding Window", question: "Problem Challenge 3: Smallest Window containing Substring (hard)", link: "https://leetcode.com/problems/minimum-window-substring/" },
  { pattern: "Sliding Window", question: "Problem Challenge 4: Words Concatenation (hard)", link: "https://leetcode.com/problems/substring-with-concatenation-of-all-words/" },
  
  // Pattern 4: Merge Intervals
  { pattern: "Merge Intervals", question: "Merge Intervals (medium)", link: "https://leetcode.com/problems/merge-intervals/" },
  { pattern: "Merge Intervals", question: "Insert Interval (medium)", link: "https://leetcode.com/problems/insert-interval/" },
  { pattern: "Merge Intervals", question: "Intervals Intersection (medium)", link: "https://leetcode.com/problems/interval-list-intersections/" },
  { pattern: "Merge Intervals", question: "Conflicting Appointments (medium)", link: "https://leetcode.com/problems/meeting-rooms/" },
  { pattern: "Merge Intervals", question: "Problem Challenge 1: Minimum Meeting Rooms (hard)", link: "https://leetcode.com/problems/meeting-rooms-ii/" },
  { pattern: "Merge Intervals", question: "Problem Challenge 2: Maximum CPU Load (hard)", link: "https://leetcode.com/problems/maximum-cpu-load/" },
  { pattern: "Merge Intervals", question: "Problem Challenge 3: Employee Free Time (hard)", link: "https://leetcode.com/problems/employee-free-time/" },
  
  // Pattern 5: Cyclic Sort
  { pattern: "Cyclic Sort", question: "Cyclic Sort (easy)", link: "https://leetcode.com/problems/missing-number/" },
  { pattern: "Cyclic Sort", question: "Find the Missing Number (easy)", link: "https://leetcode.com/problems/missing-number/" },
  { pattern: "Cyclic Sort", question: "Find all Missing Numbers (easy)", link: "https://leetcode.com/problems/find-all-numbers-disappeared-in-an-array/" },
  { pattern: "Cyclic Sort", question: "Find the Duplicate Number (easy)", link: "https://leetcode.com/problems/find-the-duplicate-number/" },
  { pattern: "Cyclic Sort", question: "Find all Duplicate Numbers (easy)", link: "https://leetcode.com/problems/find-all-duplicates-in-an-array/" },
  { pattern: "Cyclic Sort", question: "Problem Challenge 1: Find the Corrupt Pair (easy)", link: "https://leetcode.com/problems/set-mismatch/" },
  { pattern: "Cyclic Sort", question: "Problem Challenge 2: Find the Smallest Missing Positive Number (medium)", link: "https://leetcode.com/problems/first-missing-positive/" },
  { pattern: "Cyclic Sort", question: "Problem Challenge 3: Find the First K Missing Positive Numbers (hard)", link: "https://leetcode.com/problems/kth-missing-positive-number/" },
  
  // Pattern 6: In-place Reversal of a LinkedList
  { pattern: "In-place Reversal of LinkedList", question: "Reverse a LinkedList (easy)", link: "https://leetcode.com/problems/reverse-linked-list/" },
  { pattern: "In-place Reversal of LinkedList", question: "Reverse a Sub-list (medium)", link: "https://leetcode.com/problems/reverse-linked-list-ii/" },
  { pattern: "In-place Reversal of LinkedList", question: "Reverse every K-element Sub-list (medium)", link: "https://leetcode.com/problems/reverse-nodes-in-k-group/" },
  { pattern: "In-place Reversal of LinkedList", question: "Problem Challenge 1: Reverse alternating K-element Sub-list (medium)", link: "https://leetcode.com/problems/reverse-nodes-in-k-group/" },
  { pattern: "In-place Reversal of LinkedList", question: "Problem Challenge 2: Rotate a LinkedList (medium)", link: "https://leetcode.com/problems/rotate-list/" },
  
  // Pattern 7: Tree Breadth First Search
  { pattern: "Tree Breadth First Search", question: "Binary Tree Level Order Traversal (easy)", link: "https://leetcode.com/problems/binary-tree-level-order-traversal/" },
  { pattern: "Tree Breadth First Search", question: "Reverse Level Order Traversal (easy)", link: "https://leetcode.com/problems/binary-tree-level-order-traversal-ii/" },
  { pattern: "Tree Breadth First Search", question: "Zigzag Traversal (medium)", link: "https://leetcode.com/problems/binary-tree-zigzag-level-order-traversal/" },
  { pattern: "Tree Breadth First Search", question: "Level Averages in a Binary Tree (easy)", link: "https://leetcode.com/problems/average-of-levels-in-binary-tree/" },
  { pattern: "Tree Breadth First Search", question: "Minimum Depth of a Binary Tree (easy)", link: "https://leetcode.com/problems/minimum-depth-of-binary-tree/" },
  { pattern: "Tree Breadth First Search", question: "Maximum Depth of a Binary Tree (easy)", link: "https://leetcode.com/problems/maximum-depth-of-binary-tree/" },
  { pattern: "Tree Breadth First Search", question: "Level Order Successor (easy)", link: "https://www.geeksforgeeks.org/level-order-successor-of-a-node-in-binary-tree/" },
  { pattern: "Tree Breadth First Search", question: "Connect Level Order Siblings (medium)", link: "https://leetcode.com/problems/populating-next-right-pointers-in-each-node/" },
  { pattern: "Tree Breadth First Search", question: "Problem Challenge 1: Connect All Level Order Siblings (medium)", link: "https://www.educative.io/m/connect-all-siblings" },
  
  // Pattern 8: Tree Depth First Search
  { pattern: "Tree Depth First Search", question: "Binary Tree Path Sum (easy)", link: "https://leetcode.com/problems/path-sum/" },
  { pattern: "Tree Depth First Search", question: "All Paths for a Sum (medium)", link: "https://leetcode.com/problems/path-sum-ii/" },
  { pattern: "Tree Depth First Search", question: "Sum of Path Numbers (medium)", link: "https://leetcode.com/problems/sum-root-to-leaf-numbers/" },
  { pattern: "Tree Depth First Search", question: "Path With Given Sequence (medium)", link: "https://leetcode.com/problems/check-if-a-string-is-a-valid-sequence-from-root-to-leaves-path-in-a-binary-tree/" },
  { pattern: "Tree Depth First Search", question: "Count Paths for a Sum (medium)", link: "https://leetcode.com/problems/path-sum-iii/" },
  { pattern: "Tree Depth First Search", question: "Tree Diameter (medium)", link: "https://leetcode.com/problems/diameter-of-binary-tree/" },
  { pattern: "Tree Depth First Search", question: "Path with Maximum Sum (hard)", link: "https://leetcode.com/problems/binary-tree-maximum-path-sum/" },
  { pattern: "Tree Depth First Search", question: "Problem Challenge 1: Find the Tree Diameter (medium)", link: "https://leetcode.com/problems/diameter-of-binary-tree/" },
  
  // Pattern 9: Two Heaps
  { pattern: "Two Heaps", question: "Find the Median of a Number Stream (medium)", link: "https://leetcode.com/problems/find-median-from-data-stream/" },
  { pattern: "Two Heaps", question: "Sliding Window Median (hard)", link: "https://leetcode.com/problems/sliding-window-median/" },
  { pattern: "Two Heaps", question: "Maximize Capital (hard)", link: "https://leetcode.com/problems/ipo/" },
  { pattern: "Two Heaps", question: "Problem Challenge 1: Next Interval (hard)", link: "https://leetcode.com/problems/find-right-interval/" },
  
  // Pattern 10: Subsets
  { pattern: "Subsets", question: "Subsets (easy)", link: "https://leetcode.com/problems/subsets/" },
  { pattern: "Subsets", question: "Subsets With Duplicates (easy)", link: "https://leetcode.com/problems/subsets-ii/" },
  { pattern: "Subsets", question: "Permutations (medium)", link: "https://leetcode.com/problems/permutations/" },
  { pattern: "Subsets", question: "String Permutations by changing case (medium)", link: "https://leetcode.com/problems/letter-case-permutation/" },
  { pattern: "Subsets", question: "Balanced Parentheses (easy)", link: "https://leetcode.com/problems/valid-parentheses/description/" },
  { pattern: "Subsets", question: "Unique Generalized Abbreviations (medium)", link: "https://leetcode.com/problems/generalized-abbreviation/" },
  { pattern: "Subsets", question: "Problem Challenge 1: Evaluate Expression (hard)", link: "https://leetcode.com/problems/different-ways-to-add-parentheses/" },
  { pattern: "Subsets", question: "Problem Challenge 2: Structurally Unique Binary Search Trees (medium)", link: "https://leetcode.com/problems/unique-binary-search-trees-ii/" },
  { pattern: "Subsets", question: "Problem Challenge 3: Count of Structurally Unique Binary Search Trees (medium)", link: "https://leetcode.com/problems/unique-binary-search-trees/" },
  
  // Pattern 11: Modified Binary Search
  { pattern: "Modified Binary Search", question: "Order-agnostic Binary Search (easy)", link: "https://leetcode.com/problems/binary-search/" },
  { pattern: "Modified Binary Search", question: "Ceiling of a Number (medium)", link: "https://leetcode.com/problems/search-insert-position/" },
  { pattern: "Modified Binary Search", question: "Next Letter (medium)", link: "https://leetcode.com/problems/find-smallest-letter-greater-than-target/" },
  { pattern: "Modified Binary Search", question: "Number Range (medium)", link: "https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/" },
  { pattern: "Modified Binary Search", question: "Search in a Sorted Infinite Array (medium)", link: "https://leetcode.com/problems/search-in-a-sorted-array-of-unknown-size/" },
  { pattern: "Modified Binary Search", question: "Minimum Difference Element (medium)", link: "https://leetcode.com/problems/find-k-closest-elements/" },
  { pattern: "Modified Binary Search", question: "Bitonic Array Maximum (easy)", link: "https://leetcode.com/problems/peak-index-in-a-mountain-array/" },
  { pattern: "Modified Binary Search", question: "Problem Challenge 1: Search Bitonic Array (medium)", link: "https://leetcode.com/problems/search-in-rotated-sorted-array/" },
  { pattern: "Modified Binary Search", question: "Problem Challenge 2: Search in Rotated Array (medium)", link: "https://leetcode.com/problems/search-in-rotated-sorted-array/" },
  { pattern: "Modified Binary Search", question: "Problem Challenge 3: Rotation Count (medium)", link: "https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/" },
  
  // Pattern 12: Bitwise XOR
  { pattern: "Bitwise XOR", question: "Single Number (easy)", link: "https://leetcode.com/problems/single-number/" },
  { pattern: "Bitwise XOR", question: "Two Single Numbers (medium)", link: "https://leetcode.com/problems/single-number-iii/" },
  { pattern: "Bitwise XOR", question: "Complement of Base 10 Number (medium)", link: "https://leetcode.com/problems/complement-of-base-10-integer/" },
  { pattern: "Bitwise XOR", question: "Problem Challenge 1: Flip and Invert an Image (easy)", link: "https://leetcode.com/problems/flipping-an-image/" },
  
  // Pattern 13: Top 'K' Elements
  { pattern: "Top K Elements", question: "Top 'K' Numbers (easy)", link: "https://leetcode.com/problems/kth-largest-element-in-an-array/" },
  { pattern: "Top K Elements", question: "Kth Smallest Number (easy)", link: "https://leetcode.com/problems/kth-smallest-element-in-a-sorted-matrix/" },
  { pattern: "Top K Elements", question: "'K' Closest Points to the Origin (easy)", link: "https://leetcode.com/problems/k-closest-points-to-origin/" },
  { pattern: "Top K Elements", question: "Connect Ropes (easy)", link: "https://leetcode.com/problems/minimum-cost-to-connect-sticks/" },
  { pattern: "Top K Elements", question: "Top 'K' Frequent Numbers (medium)", link: "https://leetcode.com/problems/top-k-frequent-elements/" },
  { pattern: "Top K Elements", question: "Frequency Sort (medium)", link: "https://leetcode.com/problems/sort-characters-by-frequency/" },
  { pattern: "Top K Elements", question: "Kth Largest Number in a Stream (medium)", link: "https://leetcode.com/problems/kth-largest-element-in-a-stream/" },
  { pattern: "Top K Elements", question: "'K' Closest Numbers (medium)", link: "https://leetcode.com/problems/find-k-closest-elements/" },
  { pattern: "Top K Elements", question: "Maximum Distinct Elements (medium)", link: "https://leetcode.com/problems/remove-k-digits/" },
  { pattern: "Top K Elements", question: "Sum of Elements (medium)", link: "https://leetcode.com/problems/sum-of-subarray-minimums/" },
  { pattern: "Top K Elements", question: "Rearrange String (hard)", link: "https://leetcode.com/problems/reorganize-string/" },
  { pattern: "Top K Elements", question: "Problem Challenge 1: Rearrange String K Distance Apart (hard)", link: "https://leetcode.com/problems/rearrange-string-k-distance-apart/" },
  { pattern: "Top K Elements", question: "Problem Challenge 2: Scheduling Tasks (hard)", link: "https://leetcode.com/problems/task-scheduler/" },
  { pattern: "Top K Elements", question: "Problem Challenge 3: Frequency Stack (hard)", link: "https://leetcode.com/problems/maximum-frequency-stack/" },
  
  // Pattern 14: K-way Merge
  { pattern: "K-way Merge", question: "Merge K Sorted Lists (medium)", link: "https://leetcode.com/problems/merge-k-sorted-lists/" },
  { pattern: "K-way Merge", question: "Kth Smallest Number in M Sorted Lists (medium)", link: "https://leetcode.com/problems/kth-smallest-element-in-a-sorted-matrix/" },
  { pattern: "K-way Merge", question: "Kth Smallest Number in a Sorted Matrix (hard)", link: "https://leetcode.com/problems/kth-smallest-element-in-a-sorted-matrix/" },
  { pattern: "K-way Merge", question: "Smallest Number Range (hard)", link: "https://leetcode.com/problems/smallest-range-covering-elements-from-k-lists/" },
  { pattern: "K-way Merge", question: "Problem Challenge 1: K Pairs with Largest Sums (hard)", link: "https://leetcode.com/problems/find-k-pairs-with-smallest-sums/" },
  
  // Pattern 15: 0/1 Knapsack
  { pattern: "0/1 Knapsack", question: "0/1 Knapsack (medium)", link: "https://leetcode.com/problems/partition-equal-subset-sum/" },
  { pattern: "0/1 Knapsack", question: "Equal Subset Sum Partition (medium)", link: "https://leetcode.com/problems/partition-equal-subset-sum/" },
  { pattern: "0/1 Knapsack", question: "Subset Sum (medium)", link: "https://leetcode.com/problems/partition-equal-subset-sum/" },
  { pattern: "0/1 Knapsack", question: "Minimum Subset Sum Difference (hard)", link: "https://leetcode.com/problems/partition-array-into-two-arrays-to-minimize-sum-difference/" },
  { pattern: "0/1 Knapsack", question: "Count of Subset Sum (hard)", link: "https://leetcode.com/problems/target-sum/" },
  { pattern: "0/1 Knapsack", question: "Target Sum (hard)", link: "https://leetcode.com/problems/target-sum/" },
  
  // Pattern 16: Topological Sort
  { pattern: "Topological Sort", question: "Topological Sort (medium)", link: "https://leetcode.com/problems/course-schedule-ii/" },
  { pattern: "Topological Sort", question: "Tasks Scheduling (medium)", link: "https://leetcode.com/problems/course-schedule/" },
  { pattern: "Topological Sort", question: "Tasks Scheduling Order (medium)", link: "https://leetcode.com/problems/course-schedule-ii/" },
  { pattern: "Topological Sort", question: "All Tasks Scheduling Orders (medium)", link: "https://leetcode.com/problems/course-schedule-ii/" },
  { pattern: "Topological Sort", question: "Alien Dictionary (hard)", link: "https://leetcode.com/problems/alien-dictionary/" },
  { pattern: "Topological Sort", question: "Reconstructing a Sequence (medium)", link: "https://leetcode.com/problems/sequence-reconstruction/" },
  { pattern: "Topological Sort", question: "Minimum Height Trees (hard)", link: "https://leetcode.com/problems/minimum-height-trees/" },
  
  // Additional questions from the sheet (Stacks, Hash Maps, extra Tree BFS)
  { pattern: "Stacks", question: "Balanced Parentheses", link: "https://leetcode.com/problems/valid-parentheses/description/" },
  { pattern: "Stacks", question: "Reverse a String", link: "" },
  { pattern: "Stacks", question: "Next Greater Element (easy)", link: "https://leetcode.com/problems/next-greater-element-ii/description/" },
  { pattern: "Stacks", question: "Daily Temperatures (easy)", link: "https://leetcode.com/problems/daily-temperatures/" },
  { pattern: "Stacks", question: "Remove Nodes From Linked List (easy)", link: "https://leetcode.com/problems/remove-nodes-from-linked-list/" },
  { pattern: "Stacks", question: "Remove All Adjacent Duplicates in String II (medium)", link: "https://leetcode.com/problems/remove-all-adjacent-duplicates-in-string-ii/" },
  { pattern: "Stacks", question: "Simplify Path (Problem Challenge)", link: "https://leetcode.com/problems/simplify-path/" },
  { pattern: "Stacks", question: "Remove K Digits (hard) Problem challenge", link: "https://leetcode.com/problems/remove-k-digits/" },
  
  { pattern: "Hash Maps", question: "First Non-repeating Character (easy)", link: "https://leetcode.com/problems/first-unique-character-in-a-string/" },
  { pattern: "Hash Maps", question: "Maximum Number of Balloons (easy)", link: "https://leetcode.com/problems/maximum-number-of-balloons/" },
  { pattern: "Hash Maps", question: "Longest Palindrome(easy)", link: "https://leetcode.com/problems/longest-palindrome/" },
  { pattern: "Hash Maps", question: "Ransom Note (easy)", link: "https://leetcode.com/problems/ransom-note/" },
  
  { pattern: "Tree Breadth First Search", question: "Binary Tree Level Order Traversal (easy)", link: "https://leetcode.com/problems/binary-tree-level-order-traversal/" },
  { pattern: "Tree Breadth First Search", question: "Reverse Level Order Traversal (easy)", link: "https://leetcode.com/problems/binary-tree-level-order-traversal-ii/" },
  { pattern: "Tree Breadth First Search", question: "Zigzag Traversal (medium)", link: "https://leetcode.com/problems/binary-tree-zigzag-level-order-traversal/" },
  { pattern: "Tree Breadth First Search", question: "Level Averages in a Binary Tree (easy)", link: "https://leetcode.com/problems/average-of-levels-in-binary-tree/" },
  { pattern: "Tree Breadth First Search", question: "Minimum Depth of a Binary Tree (easy)", link: "https://leetcode.com/problems/minimum-depth-of-binary-tree/" },
  { pattern: "Tree Breadth First Search", question: "Maximum Depth of a Binary Tree (easy)", link: "https://leetcode.com/problems/maximum-depth-of-binary-tree/" },
  { pattern: "Tree Breadth First Search", question: "Level Order Successor (easy)", link: "https://www.geeksforgeeks.org/level-order-successor-of-a-node-in-binary-tree/" },
  { pattern: "Tree Breadth First Search", question: "Connect Level Order Siblings (medium)", link: "https://leetcode.com/problems/populating-next-right-pointers-in-each-node/" },
  { pattern: "Tree Breadth First Search", question: "Problem Challenge 1: Connect All Level Order Siblings (medium)", link: "https://www.educative.io/m/connect-all-siblings" },

  // From your new list: extra Tree BFS / DFS / Graph / Island / Greedy / Backtracking / Trie / Union Find / Ordered Set
  { pattern: "Tree Breadth First Search", question: "Problem Challenge 2: Right View of a Binary Tree (easy)", link: "https://leetcode.com/problems/binary-tree-right-side-view/" },

  // Graphs
  { pattern: "Graphs", question: "Graph Traversal: Depth First Search (DFS)", link: "" },
  { pattern: "Graphs", question: "Graph Traversal: Breadth First Search (BFS)", link: "" },
  { pattern: "Graphs", question: "Find if Path Exists in Graph (easy)", link: "https://leetcode.com/problems/find-if-path-exists-in-graph/" },
  { pattern: "Graphs", question: "Number of Provinces (medium)", link: "https://leetcode.com/problems/number-of-provinces/" },
  { pattern: "Graphs", question: "Minimum Number of Vertices to Reach All Nodes (medium)", link: "https://leetcode.com/problems/minimum-number-of-vertices-to-reach-all-nodes/" },

  // Island (Matrix traversal)
  { pattern: "Island (Matrix traversal)", question: "Number of Islands (easy)", link: "https://leetcode.com/problems/number-of-islands/" },
  { pattern: "Island (Matrix traversal)", question: "Biggest Island (easy)", link: "" },
  { pattern: "Island (Matrix traversal)", question: "Flood Fill (easy)", link: "https://leetcode.com/problems/flood-fill/" },
  { pattern: "Island (Matrix traversal)", question: "Number of Closed Islands (easy)", link: "https://leetcode.com/problems/number-of-closed-islands/" },
  { pattern: "Island (Matrix traversal)", question: "Problem Challenge 1 (easy)", link: "" },
  { pattern: "Island (Matrix traversal)", question: "Problem Challenge 2 (medium)", link: "" },
  { pattern: "Island (Matrix traversal)", question: "Problem Challenge 3 (medium)", link: "" },

  // Extra Two Heaps question
  { pattern: "Two Heaps", question: "Maximum Sum Combinations (medium)", link: "https://www.interviewbit.com/problems/maximum-sum-combinations/" },

  // Extra Subsets (Educative links)
  { pattern: "Subsets", question: "Subsets (easy) - Educative", link: "https://www.educative.io/courses/grokking-the-coding-interview/gx2OqlvEnWG" },
  { pattern: "Subsets", question: "Subsets With Duplicates (easy) - Educative", link: "https://www.educative.io/courses/grokking-the-coding-interview/7npk3V3JQNr" },
  { pattern: "Subsets", question: "Permutations (medium) - Educative", link: "https://www.educative.io/courses/grokking-the-coding-interview/B8R83jyN3KY" },
  { pattern: "Subsets", question: "String Permutations by changing case (medium)", link: "" },
  { pattern: "Subsets", question: "Balanced Parentheses (hard)", link: "" },

  // Extra Modified Binary Search questions
  { pattern: "Modified Binary Search", question: "Search a 2D Matrix (medium)", link: "https://leetcode.com/problems/search-a-2d-matrix/" },
  { pattern: "Modified Binary Search", question: "Minimum Number of Days to Make m Bouquets (medium)", link: "https://leetcode.com/problems/minimum-number-of-days-to-make-m-bouquets/" },
  { pattern: "Modified Binary Search", question: "Koko Eating Bananas (medium)", link: "https://leetcode.com/problems/koko-eating-bananas/" },
  { pattern: "Modified Binary Search", question: "Capacity To Ship Packages Within D Days (medium)", link: "https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/" },
  { pattern: "Modified Binary Search", question: "Median of Two Sorted Arrays (hard)", link: "https://leetcode.com/problems/median-of-two-sorted-arrays/" },

  // Greedy Algorithms
  { pattern: "Greedy Algorithms", question: "Valid Palindrome II (easy)", link: "https://leetcode.com/problems/valid-palindrome-ii/" },
  { pattern: "Greedy Algorithms", question: "Maximum Length of Pair Chain (medium)", link: "https://leetcode.com/problems/maximum-length-of-pair-chain/" },
  { pattern: "Greedy Algorithms", question: "Minimum Add to Make Parentheses Valid (medium)", link: "https://leetcode.com/problems/minimum-add-to-make-parentheses-valid/" },
  { pattern: "Greedy Algorithms", question: "Remove Duplicate Letters (medium)", link: "https://leetcode.com/problems/remove-duplicate-letters/" },
  { pattern: "Greedy Algorithms", question: "Largest Palindromic Number (medium)", link: "https://leetcode.com/problems/largest-palindromic-number/" },
  { pattern: "Greedy Algorithms", question: "Removing Minimum and Maximum From Array (medium)", link: "https://leetcode.com/problems/removing-minimum-and-maximum-from-array/" },

  // 0/1 Knapsack (extra GFG links)
  { pattern: "0/1 Knapsack", question: "0/1 Knapsack (medium) - GFG", link: "https://www.geeksforgeeks.org/0-1-knapsack-problem-dp-10/" },
  { pattern: "0/1 Knapsack", question: "Subset Sum (medium) - GFG", link: "https://www.geeksforgeeks.org/subset-sum-problem-dp-25/" },
  { pattern: "0/1 Knapsack", question: "Minimum Subset Sum Difference (hard) - GFG", link: "https://www.geeksforgeeks.org/partition-a-set-into-two-subsets-such-that-the-difference-of-subset-sums-is-minimum/" },
  { pattern: "0/1 Knapsack", question: "Count of Subset Sum (hard)", link: "" },

  // Backtracking
  { pattern: "Backtracking", question: "Combination Sum (medium)", link: "https://leetcode.com/problems/combination-sum/" },
  { pattern: "Backtracking", question: "Combination Sum II (medium)", link: "https://leetcode.com/problems/combination-sum-ii/" },
  { pattern: "Backtracking", question: "Word Search (medium)", link: "https://leetcode.com/problems/word-search/" },
  { pattern: "Backtracking", question: "Word Search II (hard)", link: "https://leetcode.com/problems/word-search-ii/" },
  { pattern: "Backtracking", question: "Sudoku Solver (hard)", link: "https://leetcode.com/problems/sudoku-solver/" },
  { pattern: "Backtracking", question: "Factor Combinations (medium)", link: "https://leetcode.com/problems/factor-combinations/" },
  { pattern: "Backtracking", question: "Split a String Into the Max Number of Unique Substrings (medium)", link: "https://leetcode.com/problems/split-a-string-into-the-max-number-of-unique-substrings/" },

  // Trie
  { pattern: "Trie", question: "Implement Trie (Prefix Tree) (medium)", link: "https://leetcode.com/problems/implement-trie-prefix-tree/" },
  { pattern: "Trie", question: "Index Pairs of a String (easy)", link: "https://leetcode.com/problems/index-pairs-of-a-string/" },
  { pattern: "Trie", question: "Design Add and Search Words Data Structure (medium)", link: "https://leetcode.com/problems/design-add-and-search-words-data-structure/" },
  { pattern: "Trie", question: "Extra Characters in a String (medium)", link: "https://leetcode.com/problems/extra-characters-in-a-string/" },
  { pattern: "Trie", question: "Search Suggestions System (medium)", link: "https://leetcode.com/problems/search-suggestions-system/" },

  // Union Find
  { pattern: "Union Find", question: "Redundant Connection (medium)", link: "https://leetcode.com/problems/redundant-connection/" },
  { pattern: "Union Find", question: "Redundant Connection II (hard)", link: "https://leetcode.com/problems/redundant-connection-ii/" },
  { pattern: "Union Find", question: "Number of Provinces (medium)", link: "https://leetcode.com/problems/number-of-provinces/" },
  { pattern: "Union Find", question: "Is Graph Bipartite? (medium)", link: "https://leetcode.com/problems/is-graph-bipartite/" },
  { pattern: "Union Find", question: "Path With Minimum Effort (medium)", link: "https://leetcode.com/problems/path-with-minimum-effort/" },

  // Ordered Set
  { pattern: "Ordered Set", question: "Merge Similar Items (easy)", link: "https://leetcode.com/problems/merge-similar-items/" },
  { pattern: "Ordered Set", question: "132 Pattern (medium)", link: "https://leetcode.com/problems/132-pattern/" },
  { pattern: "Ordered Set", question: "My Calendar I (medium)", link: "https://leetcode.com/problems/my-calendar-i/" },
  { pattern: "Ordered Set", question: "My Calendar II (hard)", link: "https://leetcode.com/problems/my-calendar-ii/" },
];

// Extract difficulty from question name
function extractDifficulty(questionName) {
  const lower = questionName.toLowerCase();
  if (lower.includes('(hard)') || lower.includes('hard')) return 'Hard';
  if (lower.includes('(medium)') || lower.includes('medium')) return 'Medium';
  if (lower.includes('(easy)') || lower.includes('easy')) return 'Easy';
  return 'Medium'; // Default
}

async function importQuestions() {
  try {
    // Ensure data directory exists
    await fs.mkdir(DATA_DIR, { recursive: true });
    
    // Create questions array
    const questions = spreadsheetData.map((item, index) => ({
      id: `q-${Date.now()}-${index}-${Math.random().toString(36).substr(2, 9)}`,
      name: item.question,
      topic: item.pattern,
      difficulty: extractDifficulty(item.question),
      link: item.link,
      status: 'Not Started',
      solution: '',
      mistakes: '',
      learnings: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));
    
    // Read existing data or create new
    let data;
    try {
      const existingData = await fs.readFile(DATA_FILE, 'utf8');
      data = JSON.parse(existingData);
    } catch {
      data = {
        questions: [],
        lastUpdated: new Date().toISOString(),
        dailyStreak: 0,
        lastSolvedDate: null
      };
    }
    
    // Replace questions
    data.questions = questions;
    data.lastUpdated = new Date().toISOString();
    
    // Write to file
    await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
    
    console.log(`✅ Successfully imported ${questions.length} questions!`);
    console.log(`📁 Data saved to: ${DATA_FILE}`);
    console.log(`\nTopics imported:`);
    const topics = [...new Set(questions.map(q => q.topic))];
    topics.forEach(topic => {
      const count = questions.filter(q => q.topic === topic).length;
      console.log(`  - ${topic}: ${count} questions`);
    });
    
  } catch (error) {
    console.error('❌ Error importing questions:', error);
    process.exit(1);
  }
}

// Run import
importQuestions();

