import { NextRequest, NextResponse } from 'next/server';
import { splitWords } from '@/lib/utils';
import { generateMockResults } from '@/lib/mock-data';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q');

  if (!query) {
    return NextResponse.json({ error: 'Query parameter is required' }, { status: 400 });
  }

  const words = splitWords(query);
  
  if (words.length !== 2) {
    return NextResponse.json({ error: 'Exactly two words are required' }, { status: 400 });
  }

  await new Promise(resolve => setTimeout(resolve, 1000));

  const mockResults = generateMockResults(query);

  return NextResponse.json({
    query,
    results: mockResults,
    totalResults: mockResults.length,
    searchTime: Math.random() * 500 + 200 // Random time between 200-700ms
  });
} 