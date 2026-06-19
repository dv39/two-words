"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Footer } from "@/components/footer";
import Link from "next/link";

interface SearchResult {
  id: string;
  title: string;
  url: string;
  snippet: string;
  relevance: number;
  category: string;
}

function SearchResultsContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTime, setSearchTime] = useState(0);

  useEffect(() => {
    if (!query) {
      setIsLoading(false);
      return;
    }

    const abortController = new AbortController();

    const performSearch = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `/api/search?q=${encodeURIComponent(query)}`,
          { signal: abortController.signal }
        );

        if (!response.ok) {
          const body = await response.json().catch(() => null);
          throw new Error(
            body?.error ?? `Search request failed (status ${response.status})`
          );
        }

        const data = await response.json();
        setResults(data.results ?? []);
        setSearchTime(data.searchTime ?? 0);
      } catch (err) {
        if (abortController.signal.aborted) return;
        setResults([]);
        setError(
          err instanceof Error ? err.message : "An unexpected error occurred"
        );
      } finally {
        if (!abortController.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    performSearch();

    return () => {
      abortController.abort();
    };
  }, [query]);

  const words = query.trim().split(/\s+/).filter(Boolean);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/" className="text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 mb-4 inline-block">
            ← Back to Two Words
          </Link>
          
          <div className="flex items-center gap-4 mb-6">
            <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-200">
              Search Results
            </h1>
            <Badge variant="outline" className="text-lg px-3 py-1">
              {words[0] ?? ""} {words[1] ?? ""}
            </Badge>
          </div>

          {!isLoading && !error && (
            <p className="text-slate-600 dark:text-slate-400">
              Found {results.length} results in {Math.round(searchTime)}ms
            </p>
          )}
        </div>

        {/* Loading State */}
        {isLoading && (
          <Card className="max-w-4xl mx-auto">
            <CardContent className="p-8 text-center">
              <LoadingSpinner size="lg" className="mb-4" />
              <p className="text-slate-600 dark:text-slate-400">
                Searching for connections between &ldquo;{words[0] ?? ""}&rdquo; and &ldquo;{words[1] ?? ""}&rdquo;...
              </p>
            </CardContent>
          </Card>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <Card className="max-w-2xl mx-auto">
            <CardContent className="p-8 text-center">
              <h3 className="text-xl font-semibold text-red-600 dark:text-red-400 mb-4">
                Something went wrong
              </h3>
              <p className="text-slate-600 dark:text-slate-400 mb-6">
                {error}
              </p>
              <div className="flex justify-center gap-4">
                <Button onClick={() => window.location.reload()}>
                  Try Again
                </Button>
                <Link href="/">
                  <Button variant="outline">New Search</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {!isLoading && !error && results.length > 0 && (
          <div className="space-y-6 max-w-4xl mx-auto">
            {results.map((result) => (
              <Card key={result.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-xl mb-2">
                        <a 
                          href={result.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-slate-800 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400"
                        >
                          {result.title}
                        </a>
                      </CardTitle>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {result.url}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {Math.round(result.relevance * 100)}% match
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {result.category}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {result.snippet}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* No Results */}
        {!isLoading && !error && results.length === 0 && (
          <Card className="max-w-2xl mx-auto">
            <CardContent className="p-8 text-center">
              <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-4">
                No results found for &ldquo;{query}&rdquo;
              </h3>
              <p className="text-slate-600 dark:text-slate-400 mb-6">
                Try different word combinations or explore our example searches for inspiration.
              </p>
              <Link href="/">
                <Button>Try Another Search</Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Related Searches */}
        {!isLoading && !error && results.length > 0 && words.length >= 2 && (
          <Card className="max-w-4xl mx-auto mt-8">
            <CardHeader>
              <CardTitle className="text-lg">Related Two-Word Searches</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {[
                  `${words[0]} innovation`,
                  `${words[1]} future`,
                  `creative ${words[0]}`,
                  `digital ${words[1]}`,
                  `${words[0]} trends`,
                  `${words[1]} applications`
                ].map((relatedSearch, index) => (
                  <Link key={index} href={`/search?q=${encodeURIComponent(relatedSearch)}`}>
                    <Badge
                      variant="outline"
                      className="cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700"
                    >
                      {relatedSearch}
                    </Badge>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
      
      <Footer />
    </div>
  );
}

export default function SearchResults() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    }>
      <SearchResultsContent />
    </Suspense>
  );
} 