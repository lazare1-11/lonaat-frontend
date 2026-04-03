/**
 * DEBUG HELPER - ENTERPRISE LEVEL DEBUGGING
 * Helps identify undefined variables and data contract mismatches
 */

/**
 * Debug a variable with full context
 */
export function debugVariable(name: string, value: any, context?: string): void {
  console.log(`🔍 DEBUG [${context || 'GLOBAL'}]: ${name}:`, {
    value,
    type: typeof value,
    isArray: Array.isArray(value),
    isNull: value === null,
    isUndefined: value === undefined,
    length: Array.isArray(value) ? value.length : 'N/A',
    keys: typeof value === 'object' && value !== null ? Object.keys(value) : 'N/A',
    timestamp: new Date().toISOString()
  });
}

/**
 * Debug API response structure
 */
export function debugApiResponse(name: string, response: any): void {
  console.log(`🔍 DEBUG [API_RESPONSE]: ${name}:`, {
    success: response?.success,
    hasData: !!response?.data,
    dataKeys: response?.data ? Object.keys(response.data) : 'N/A',
    dataType: typeof response?.data,
    isArray: Array.isArray(response?.data),
    arrayLength: Array.isArray(response?.data) ? response.data.length : 'N/A',
    headers: response?.headers,
    timestamp: new Date().toISOString()
  });
}

/**
 * Debug component state
 */
export function debugComponentState(componentName: string, state: any): void {
  console.log(`🔍 DEBUG [COMPONENT]: ${componentName}:`, {
    stateKeys: Object.keys(state),
    stateValues: state,
    timestamp: new Date().toISOString()
  });
}

/**
 * Create a debug wrapper for functions
 */
export function createDebugWrapper<T extends any[], R>(
  fn: (...args: T[]) => R,
  functionName: string
) {
  return (...args: T[]): R => {
    console.log(`🔍 DEBUG [FUNCTION_CALL]: ${functionName}:`, {
      args,
      argTypes: args.map(arg => typeof arg),
      timestamp: new Date().toISOString()
    });
    
    try {
      const result = fn(...args);
      console.log(`🔍 DEBUG [FUNCTION_RESULT]: ${functionName}:`, {
        result,
        resultType: typeof result,
        timestamp: new Date().toISOString()
      });
      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const stack = error instanceof Error ? error.stack : undefined;
      console.error(`🔍 DEBUG [FUNCTION_ERROR]: ${functionName}:`, {
        error: message,
        stack,
        timestamp: new Date().toISOString()
      });
      throw error;
    }
  };
}

/**
 * Debug array operations specifically
 */
export function debugArrayOperation(operation: string, array: any[]): void {
  console.log(`🔍 DEBUG [ARRAY]: ${operation}:`, {
    isArray: Array.isArray(array),
    isNull: array === null,
    isUndefined: array === undefined,
    length: Array.isArray(array) ? array.length : 'N/A',
    firstItem: Array.isArray(array) && array.length > 0 ? array[0] : 'N/A',
    lastItem: Array.isArray(array) && array.length > 0 ? array[array.length - 1] : 'N/A',
    timestamp: new Date().toISOString()
  });
}
