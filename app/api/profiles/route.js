import { NextResponse } from 'next/server';

// In-memory cache for development. In production, consider Redis or at least Vercel KV.
const cache = {
  leetcode: { data: null, timestamp: 0 },
  codeforces: { data: null, timestamp: 0 },
  atcoder: { data: null, timestamp: 0 }
};

const CACHE_TTL = 3600 * 1000; // (1 hour)

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const platform = searchParams.get('platform');
  const handle = searchParams.get('handle');

  if (!platform || !handle) {
    return NextResponse.json({ error: 'Missing platform or handle' }, { status: 400 });
  }

  const now = Date.now();

  // Return cached data if valid
  if (cache[platform]?.data && (now - cache[platform].timestamp < CACHE_TTL)) {
    return NextResponse.json(cache[platform].data);
  }

  try {
    let result = {};

    if (platform === 'leetcode') {
      // Fetch total solved
      const lcRes = await fetch(`https://leetcode-api-faisalshohag.vercel.app/${handle}`);
      const lcData = await lcRes.json();

      // Fetch contest data via GraphQL
      const query = `
        query userContestRankingInfo($username: String!) {
          userContestRanking(username: $username) {
            attendedContestsCount
            rating
          }
        }`;

      let lcRating = 0;
      let lcContests = 0;

      try {
        const gqlRes = await fetch('https://leetcode.com/graphql', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query, variables: { username: handle } })
        });
        const gqlData = await gqlRes.json();

        if (gqlData?.data?.userContestRanking) {
          lcRating = Math.round(gqlData.data.userContestRanking.rating) || 0;
          lcContests = gqlData.data.userContestRanking.attendedContestsCount || 0;
        }
      } catch (e) {
        console.error("Failed to fetch LeetCode GraphQL data", e);
      }

      result = {
        solved: lcData?.totalSolved || 0,
        rating: lcRating,
        contests: lcContests
      };

    } else if (platform === 'codeforces') {
      const [cfUserRes, cfRatingRes, cfStatusRes] = await Promise.all([
        fetch(`https://codeforces.com/api/user.info?handles=${handle}`),
        fetch(`https://codeforces.com/api/user.rating?handle=${handle}`),
        fetch(`https://codeforces.com/api/user.status?handle=${handle}`),
      ]);
      const [cfUserData, cfRatingData, cfStatusData] = await Promise.all([
        cfUserRes.json(),
        cfRatingRes.json(),
        cfStatusRes.json(),
      ]);

      const cfRating = cfUserData?.result?.[0]?.rating || 0;
      const cfMaxRating = cfUserData?.result?.[0]?.maxRating || 0;
      const cfRank = cfUserData?.result?.[0]?.rank || '';
      const cfMaxRank = cfUserData?.result?.[0]?.maxRank || '';
      const cfContests = cfRatingData?.result?.length || 0;

      const solvedSet = new Set();
      if (Array.isArray(cfStatusData?.result)) {
        for (const sub of cfStatusData.result) {
          if (sub.verdict === 'OK' && sub.problem) {
            solvedSet.add(`${sub.problem.contestId || ''}-${sub.problem.index || sub.problem.name}`);
          }
        }
      }

      result = {
        solved: solvedSet.size,
        rating: cfRating,
        maxRating: cfMaxRating,
        rank: cfRank,
        maxRank: cfMaxRank,
        contests: cfContests
      };
    } else if (platform === 'atcoder') {
      const historyRes = await fetch(`https://atcoder.jp/users/${encodeURIComponent(handle)}/history/json`);
      const historyData = historyRes.ok ? await historyRes.json() : [];

      const history = Array.isArray(historyData) ? historyData : [];
      const rating = history.length > 0 ? (history[history.length - 1].NewRating || 0) : 0;
      const maxRating = history.length > 0 ? Math.max(...history.map((c) => c.NewRating || 0)) : 0;

      result = {
        rating,
        maxRating,
        contests: history.length
      };
    } else {
      return NextResponse.json({ error: 'Invalid platform' }, { status: 400 });
    }

    // Update Cache
    cache[platform] = { data: result, timestamp: now };

    return NextResponse.json(result);

  } catch (error) {
    console.error(`Error fetching ${platform} data:`, error);
    // If error, return stale cache if available, otherwise return 0s
    if (cache[platform]?.data) {
      return NextResponse.json(cache[platform].data);
    }

    const emptyByPlatform = {
      leetcode: { solved: 0, rating: 0, contests: 0 },
      codeforces: { solved: 0, rating: 0, maxRating: 0, rank: '', maxRank: '', contests: 0 },
      atcoder: { solved: 0, rating: 0, maxRating: 0, contests: 0 },
    };

    return NextResponse.json({
      error: 'Failed to fetch data',
      ...(emptyByPlatform[platform] || {})
    }, { status: 500 });
  }
}
