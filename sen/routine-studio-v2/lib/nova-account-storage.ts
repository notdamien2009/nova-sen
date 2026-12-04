export function accountStorageKey(base: string): string {
 if(typeof window==='undefined')throw new Error('Browser account required');
 const account=(window as Window & { NovaAccount?: {key:(s:string)=>string} }).NovaAccount;
 if(!account)throw new Error('Parent account required');
 return account.key(base);
}
