from collections import Counter, defaultdict, deque
from heapq import heappush, heappop, heapreplace, nsmallest
from bisect import bisect_left

def two_sum(a, target):
    seen = {}
    for i, x in enumerate(a):
        if target-x in seen: return [seen[target-x], i]
        seen[x] = i
    return []

def group_anagrams(words):
    groups = defaultdict(list)
    for w in words: groups[''.join(sorted(w))].append(w)
    return list(groups.values())

def longest_unique(s):
    last, left, best = {}, 0, 0
    for right, ch in enumerate(s):
        left = max(left, last.get(ch, -1)+1)
        last[ch] = right
        best = max(best, right-left+1)
    return best

def subarray_sum(a, k):
    counts, prefix, ans = {0:1}, 0, 0
    for x in a:
        prefix += x
        ans += counts.get(prefix-k, 0)
        counts[prefix] = counts.get(prefix,0)+1
    return ans

def product_except(a):
    out, p = [1]*len(a), 1
    for i,x in enumerate(a):
        out[i] = p
        p *= x
    p = 1
    for i in range(len(a)-1,-1,-1):
        out[i] *= p
        p *= a[i]
    return out

def three_sum(a):
    a = sorted(a)
    out = []
    for i in range(len(a)-2):
        if i and a[i] == a[i-1]: continue
        l,r = i+1,len(a)-1
        while l<r:
            s = a[i]+a[l]+a[r]
            if s<0: l+=1
            elif s>0: r-=1
            else:
                out.append([a[i],a[l],a[r]])
                l+=1; r-=1
                while l<r and a[l]==a[l-1]: l+=1
                while l<r and a[r]==a[r+1]: r-=1
    return out

def trap(a):
    l,r, lm,rm,ans=0,len(a)-1,0,0,0
    while l<=r:
        if a[l]<=a[r]:
            lm=max(lm,a[l]); ans+=lm-a[l]; l+=1
        else:
            rm=max(rm,a[r]); ans+=rm-a[r]; r-=1
    return ans

def first_index(a,x):
    lo,hi=0,len(a)
    while lo<hi:
        mid=(lo+hi)//2
        if a[mid]<x: lo=mid+1
        else: hi=mid
    return lo if lo<len(a) and a[lo]==x else -1

def ship_capacity(a,d):
    lo,hi=max(a),sum(a)
    while lo<hi:
        cap=(lo+hi)//2
        days,load=1,0
        for x in a:
            if load+x>cap: days+=1; load=0
            load+=x
        if days<=d: hi=cap
        else: lo=cap+1
    return lo

def top_k(a,k):
    counts=Counter(a)
    return nsmallest(k,counts,key=lambda x:(-counts[x],x))

def kth_largest(a,k):
    h=[]
    for x in a:
        if len(h)<k: heappush(h,x)
        elif x>h[0]: heapreplace(h,x)
    return h[0]

def daily_temperatures(a):
    st,out=[],[0]*len(a)
    for i,x in enumerate(a):
        while st and a[st[-1]]<x:
            j=st.pop(); out[j]=i-j
        st.append(i)
    return out

def largest_rectangle(a):
    st,best=[],0
    for i,h in enumerate(a+[0]):
        while st and a[st[-1]]>h:
            height=a[st.pop()]
            left=st[-1] if st else -1
            best=max(best,height*(i-left-1))
        st.append(i)
    return best

def merge_intervals(a):
    out=[]
    for s,e in sorted(a):
        if out and s<=out[-1][1]: out[-1][1]=max(out[-1][1],e)
        else: out.append([s,e])
    return out

def meeting_rooms(a):
    h,best=[],0
    for s,e in sorted(a):
        while h and h[0]<=s: heappop(h)
        heappush(h,e); best=max(best,len(h))
    return best

def islands(grid):
    if not grid or not grid[0]: return 0
    m,n=len(grid),len(grid[0]); seen=set(); count=0
    for r in range(m):
        for c in range(n):
            if grid[r][c]!=1 or (r,c) in seen: continue
            count+=1; q=deque([(r,c)]); seen.add((r,c))
            while q:
                i,j=q.popleft()
                for x,y in ((i+1,j),(i-1,j),(i,j+1),(i,j-1)):
                    if 0<=x<m and 0<=y<n and grid[x][y]==1 and (x,y) not in seen:
                        seen.add((x,y)); q.append((x,y))
    return count

def rotting(grid):
    if not grid or not grid[0]: return 0
    a=[row[:] for row in grid]; m,n=len(a),len(a[0]); q=deque(); fresh=0
    for i in range(m):
        for j in range(n):
            if a[i][j]==2: q.append((i,j,0))
            elif a[i][j]==1: fresh+=1
    t=0
    while q:
        i,j,t=q.popleft()
        for x,y in ((i+1,j),(i-1,j),(i,j+1),(i,j-1)):
            if 0<=x<m and 0<=y<n and a[x][y]==1:
                a[x][y]=2; fresh-=1; q.append((x,y,t+1))
    return -1 if fresh else t

def can_finish(n, pairs):
    adj=[[] for _ in range(n)]; degree=[0]*n
    for c,p in pairs: adj[p].append(c); degree[c]+=1
    q=deque(i for i in range(n) if degree[i]==0); count=0
    while q:
        u=q.popleft(); count+=1
        for v in adj[u]:
            degree[v]-=1
            if degree[v]==0: q.append(v)
    return count==n

def network_delay(edges,n,s):
    adj=defaultdict(list)
    for u,v,w in edges: adj[u].append((v,w))
    dist={s:0}; h=[(0,s)]
    while h:
        d,u=heappop(h)
        if d!=dist[u]: continue
        for v,w in adj[u]:
            nd=d+w
            if nd<dist.get(v,float('inf')):
                dist[v]=nd; heappush(h,(nd,v))
    return max(dist.values()) if len(dist)==n else -1

def components(n,edges):
    p=list(range(n)); size=[1]*n; count=n
    def find(x):
        while x!=p[x]: p[x]=p[p[x]]; x=p[x]
        return x
    for u,v in edges:
        x,y=find(u),find(v)
        if x==y: continue
        if size[x]<size[y]: x,y=y,x
        p[y]=x; size[x]+=size[y]; count-=1
    return count

def coin_change(coins,amount):
    dp=[0]+[amount+1]*amount
    for x in range(1,amount+1):
        for c in coins:
            if c<=x: dp[x]=min(dp[x],1+dp[x-c])
    return dp[amount] if dp[amount]<=amount else -1

def rob(a):
    prev2=prev=0
    for x in a: prev2,prev=prev,max(prev,prev2+x)
    return prev

def lis(a):
    tails=[]
    for x in a:
        i=bisect_left(tails,x)
        if i==len(tails): tails.append(x)
        else: tails[i]=x
    return len(tails)

def edit_distance(a,b):
    prev=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        cur=[i]
        for j,y in enumerate(b,1):
            cur.append(min(prev[j]+1,cur[-1]+1,prev[j-1]+(x!=y)))
        prev=cur
    return prev[-1]

def subsets(a):
    out=[]
    def dfs(i,path):
        out.append(path[:])
        for j in range(i,len(a)):
            path.append(a[j]); dfs(j+1,path); path.pop()
    dfs(0,[])
    return sorted(out)

def word_search(board,word):
    if not word: return True
    if not board or not board[0]: return False
    m,n=len(board),len(board[0]); seen=set()
    def dfs(i,j,k):
        if k==len(word): return True
        if not (0<=i<m and 0<=j<n) or (i,j) in seen or board[i][j]!=word[k]: return False
        seen.add((i,j))
        ok=any(dfs(x,y,k+1) for x,y in ((i+1,j),(i-1,j),(i,j+1),(i,j-1)))
        seen.remove((i,j)); return ok
    return any(dfs(i,j,0) for i in range(m) for j in range(n))

def kmp(text,pattern):
    if not pattern: return 0
    lps=[0]*len(pattern); j=0
    for i in range(1,len(pattern)):
        while j and pattern[i]!=pattern[j]: j=lps[j-1]
        if pattern[i]==pattern[j]: j+=1
        lps[i]=j
    j=0
    for i,c in enumerate(text):
        while j and c!=pattern[j]: j=lps[j-1]
        if c==pattern[j]: j+=1
        if j==len(pattern): return i-j+1
    return -1

def single_number(a):
    x=0
    for v in a: x^=v
    return x

def palindrome(s):
    start,end=0,0
    for i in range(len(s)):
        for l,r in ((i,i),(i,i+1)):
            while l>=0 and r<len(s) and s[l]==s[r]: l-=1; r+=1
            if r-l-1>end-start: start,end=l+1,r
    return s[start:end]

def can_jump(a):
    if not a: return False
    reach=0
    for i,x in enumerate(a):
        if i>reach: return False
        reach=max(reach,i+x)
    return True

def max_subarray(a):
    best=ending=a[0]
    for x in a[1:]: ending=max(x,ending+x); best=max(best,ending)
    return best

def valid_parens(s):
    st=[]; match={')':'(',']':'[','}':'{'}
    for c in s:
        if c in match:
            if not st or st.pop()!=match[c]: return False
        else: st.append(c)
    return not st

def tree_levels(root):
    # Node representation: [value, left, right], None for absent children.
    if root is None: return []
    q=deque([root]); out=[]
    while q:
        level=[]
        for _ in range(len(q)):
            value,left,right=q.popleft(); level.append(value)
            if left is not None: q.append(left)
            if right is not None: q.append(right)
        out.append(level)
    return out

def valid_bst(root):
    # Node representation: [value, left, right], None for absent children.
    def visit(node,low,high):
        if node is None: return True
        x,l,r=node
        return low<x<high and visit(l,low,x) and visit(r,x,high)
    return visit(root,float('-inf'),float('inf'))

def tree_diameter(root):
    best=0
    def height(node):
        nonlocal best
        if node is None: return 0
        _,l,r=node; a,b=height(l),height(r)
        best=max(best,a+b)
        return 1+max(a,b)
    height(root); return best

def reverse_list(values):
    # Adapter constructs actual singly linked nodes for a JSON-friendly test.
    class Node:
        def __init__(self,val,next=None): self.val,self.next=val,next
    head=None
    for x in reversed(values): head=Node(x,head)
    prev=None; cur=head
    while cur:
        nxt=cur.next; cur.next=prev; prev=cur; cur=nxt
    out=[]
    while prev: out.append(prev.val); prev=prev.next
    return out

def cycle_list(values,pos):
    # Build linked nodes; pos=-1 means no cycle, otherwise tail points to pos.
    class Node:
        def __init__(self,val): self.val,self.next=val,None
    nodes=[Node(x) for x in values]
    for a,b in zip(nodes,nodes[1:]): a.next=b
    if nodes and pos>=0: nodes[-1].next=nodes[pos]
    slow=fast=nodes[0] if nodes else None
    while fast and fast.next:
        slow=slow.next; fast=fast.next.next
        if slow is fast: return True
    return False

def stream_medians(values):
    low=[]; high=[]; out=[]
    for x in values:
        heappush(low,-x); heappush(high,-heappop(low))
        if len(high)>len(low): heappush(low,-heappop(high))
        out.append(-low[0] if len(low)>len(high) else (-low[0]+high[0])/2)
    return out

def lru_trace(capacity,operations):
    # OrderedDict combines hashing and linked order; only get results returned.
    from collections import OrderedDict
    cache=OrderedDict(); out=[]
    for op,k,*rest in operations:
        if op=='get':
            if k not in cache: out.append(-1)
            else: cache.move_to_end(k); out.append(cache[k])
        else:
            cache[k]=rest[0]; cache.move_to_end(k)
            if len(cache)>capacity: cache.popitem(last=False)
    return out

def mst(n,edges):
    p=list(range(n)); size=[1]*n; total=0; used=0
    def root(x):
        while x!=p[x]: p[x]=p[p[x]]; x=p[x]
        return x
    for u,v,w in sorted(edges,key=lambda e:e[2]):
        x,y=root(u),root(v)
        if x==y: continue
        if size[x]<size[y]: x,y=y,x
        p[y]=x; size[x]+=size[y]; used+=1; total+=w
    return total if used==max(0,n-1) else None
