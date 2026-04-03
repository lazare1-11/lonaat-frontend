/**
 * RETRY CLIENT - SAFE RETRY STRATEGY
 * Exponential backoff for GET requests only
 * Never auto-retry mutations unless idempotency key is used
 */

interface RetryOptions {
  maxRetries?: number;
  baseDelay?: number;
  maxDelay?: number;
  retryCondition?: (error: any) => boolean;
}

class RetryClient {
  private defaultOptions: RetryOptions = {
    maxRetries: 2,
    baseDelay: 100,
    maxDelay: 1000,
    retryCondition: (error) => {
      // Retry on network errors and 5xx server errors
      return !error.response || (error.response.status >= 500 && error.response.status < 600);
    }
  };

  /**
   * Wait for specified milliseconds
   */
  private wait(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Calculate exponential backoff delay
   */
  private calculateDelay(attempt: number, baseDelay: number, maxDelay: number): number {
    const delay = baseDelay * Math.pow(2, attempt);
    return Math.min(delay, maxDelay);
  }

  /**
   * Execute request with retry logic (GET requests only)
   */
  async get(url: string, options: RetryOptions = {}): Promise<any> {
    const mergedOptions = { ...this.defaultOptions, ...options };
    const { maxRetries = 0, baseDelay = 0, maxDelay = 0, retryCondition = () => false } = mergedOptions;

    let lastError: any;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': typeof window !== 'undefined' 
              ? `Bearer ${localStorage.getItem('token')}` 
              : ''
          },
          credentials: 'include'
        });

        if (!response.ok) {
          const error = new Error(`HTTP ${response.status}: ${response.statusText}`);
          (error as any).response = response;
          throw error;
        }

        const data = await response.json();
        
        // Success on first attempt or retry
        if (attempt > 0) {
          console.log(`✅ Retry successful after ${attempt} attempts for: ${url}`);
        }
        
        return data;

      } catch (error) {
        lastError = error;

        const message = error instanceof Error ? error.message : String(error);

        // Don't retry if it's the last attempt or retry condition fails
        if (attempt === maxRetries || !retryCondition(error)) {
          break;
        }

        const delay = this.calculateDelay(attempt, baseDelay, maxDelay);
        console.warn(`⚠️ Request failed (attempt ${attempt + 1}/${maxRetries + 1}), retrying in ${delay}ms:`, message);
        
        await this.wait(delay);
      }
    }

    // All retries failed
    console.error(`❌ Request failed after ${maxRetries + 1} attempts:`, lastError);
    throw lastError;
  }

  /**
   * Execute POST request with optional retry (only if idempotency key is present)
   */
  async post(url: string, body: any, idempotencyKey?: string, options: RetryOptions = {}): Promise<any> {
    // Only retry mutations if idempotency key is provided
    if (!idempotencyKey) {
      return this.postWithoutRetry(url, body);
    }

    const mergedOptions = { ...this.defaultOptions, ...options };
    const { maxRetries = 0, baseDelay = 0, maxDelay = 0, retryCondition = () => false } = mergedOptions;

    let lastError: any;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': typeof window !== 'undefined' 
              ? `Bearer ${localStorage.getItem('token')}` 
              : '',
            'X-Idempotency-Key': idempotencyKey
          },
          body: JSON.stringify(body),
          credentials: 'include'
        });

        if (!response.ok) {
          const error = new Error(`HTTP ${response.status}: ${response.statusText}`);
          (error as any).response = response;
          throw error;
        }

        const data = await response.json();
        
        if (attempt > 0) {
          console.log(`✅ Idempotent retry successful after ${attempt} attempts for: ${url}`);
        }
        
        return data;

      } catch (error) {
        lastError = error;

        const message = error instanceof Error ? error.message : String(error);

        if (attempt === maxRetries || !retryCondition(error)) {
          break;
        }

        const delay = this.calculateDelay(attempt, baseDelay, maxDelay);
        console.warn(`⚠️ Idempotent request failed (attempt ${attempt + 1}/${maxRetries + 1}), retrying in ${delay}ms:`, message);
        
        await this.wait(delay);
      }
    }

    console.error(`❌ Idempotent request failed after ${maxRetries + 1} attempts:`, lastError);
    throw lastError;
  }

  /**
   * POST request without retry (default for mutations)
   */
  private async postWithoutRetry(url: string, body: any): Promise<any> {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': typeof window !== 'undefined' 
            ? `Bearer ${localStorage.getItem('token')}` 
            : ''
        },
        body: JSON.stringify(body),
        credentials: 'include'
      });

      if (!response.ok) {
        const error = new Error(`HTTP ${response.status}: ${response.statusText}`);
        (error as any).response = response;
        throw error;
      }

      return await response.json();

    } catch (error) {
      console.error(`❌ POST request failed (no retry):`, error);
      throw error;
    }
  }

  /**
   * PUT request with optional retry (only if idempotency key is present)
   */
  async put(url: string, body: any, idempotencyKey?: string, options: RetryOptions = {}): Promise<any> {
    // Similar to POST - only retry with idempotency key
    if (!idempotencyKey) {
      return this.putWithoutRetry(url, body);
    }

    // Implementation similar to post() with idempotency
    return this.post(url, body, idempotencyKey, options);
  }

  /**
   * PUT request without retry
   */
  private async putWithoutRetry(url: string, body: any): Promise<any> {
    try {
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': typeof window !== 'undefined' 
            ? `Bearer ${localStorage.getItem('token')}` 
            : ''
        },
        body: JSON.stringify(body),
        credentials: 'include'
      });

      if (!response.ok) {
        const error = new Error(`HTTP ${response.status}: ${response.statusText}`);
        (error as any).response = response;
        throw error;
      }

      return await response.json();

    } catch (error) {
      console.error(`❌ PUT request failed (no retry):`, error);
      throw error;
    }
  }
}

// Singleton instance
export const retryClient = new RetryClient();

// Convenience functions
export const safeGet = (url: string, options?: RetryOptions) => retryClient.get(url, options);
export const safePost = (url: string, body: any, idempotencyKey?: string, options?: RetryOptions) => 
  retryClient.post(url, body, idempotencyKey, options);
export const safePut = (url: string, body: any, idempotencyKey?: string, options?: RetryOptions) => 
  retryClient.put(url, body, idempotencyKey, options);
