import { NextRequest, NextResponse } from 'next/server';

// ===== SERVER-SIDE CACHE =====
// This cache persists in the Node.js process, shared by ALL users.
// This drastically reduces actual API calls from ~4 per user visit to ~4 per cache cycle.
const serverCache = new Map<string, { data: any; expiry: number }>();

function getServerCached(key: string): any | null {
  const entry = serverCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiry) {
    serverCache.delete(key);
    return null;
  }
  return entry.data;
}

function setServerCache(key: string, data: any, ttlMinutes: number): void {
  serverCache.set(key, {
    data,
    expiry: Date.now() + ttlMinutes * 60 * 1000,
  });
}

// ===== MAIN HANDLER =====
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const endpoint = searchParams.get('endpoint');

  if (!endpoint) {
    return NextResponse.json({ error: 'Missing endpoint parameter' }, { status: 400 });
  }

  // Build a cache key from the full query
  const cacheKey = `api_${endpoint}_${searchParams.toString()}`;
  const cached = getServerCached(cacheKey);
  if (cached) {
    return NextResponse.json(cached, {
      headers: { 'X-Cache': 'HIT' },
    });
  }

  // Build the API-Football URL
  const apiUrl = new URL(endpoint, process.env.NEXT_PUBLIC_API_FOOTBALL_URL || 'https://v3.football.api-sports.io');
  
  // Forward all params except 'endpoint'
  searchParams.forEach((value, key) => {
    if (key !== 'endpoint') {
      apiUrl.searchParams.set(key, value);
    }
  });

  try {
    const response = await fetch(apiUrl.toString(), {
      headers: {
        'x-apisports-key': process.env.NEXT_PUBLIC_API_FOOTBALL_KEY || '',
      },
    });

    const data = await response.json();

    // Check for API-level errors (quota limit, etc.)
    if (data.errors && Object.keys(data.errors).length > 0) {
      const errorMsg = Object.values(data.errors)[0] as string;
      const isQuotaError = errorMsg.includes('requests') || errorMsg.includes('limit') || errorMsg.includes('subscription');
      
      // We return 200 instead of 429 to avoid the browser logging scary red "Failed to load resource" errors
      return NextResponse.json({
        ...data,
        _quotaError: isQuotaError,
        _errorMessage: isQuotaError 
          ? 'تم بلوغ الحد الأقصى للطلبات المجانية من API اليوم. يرجى العودة غداً.'
          : errorMsg,
      }, { status: 200 });
    }

    // Determine TTL based on endpoint type
    let ttl = 5; // default 5 min
    if (endpoint.includes('live=all')) ttl = 1;
    else if (endpoint.includes('fixtures') && searchParams.has('date')) {
      const dateParam = searchParams.get('date') || '';
      const today = new Date().toISOString().split('T')[0];
      if (dateParam < today) ttl = 120; // Yesterday: cache 2 hours
      else if (dateParam === today) ttl = 5; // Today: cache 5 min
      else ttl = 30; // Tomorrow: cache 30 min
    }
    else if (endpoint.includes('standings')) ttl = 60;
    else if (endpoint.includes('topscorers') || endpoint.includes('topassists')) ttl = 60;
    else if (endpoint.includes('teams')) ttl = 1440; // 24h
    else if (endpoint.includes('squads')) ttl = 120;
    else if (endpoint.includes('coachs')) ttl = 1440;
    else if (endpoint.includes('trophies')) ttl = 1440;
    else if (endpoint.includes('headtohead')) ttl = 60;
    else if (endpoint.includes('events') || endpoint.includes('statistics') || endpoint.includes('lineups')) ttl = 2;

    setServerCache(cacheKey, data, ttl);

    return NextResponse.json(data, {
      headers: { 'X-Cache': 'MISS', 'X-Cache-TTL': `${ttl}m` },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'فشل في الاتصال بالسيرفر' },
      { status: 500 }
    );
  }
}
