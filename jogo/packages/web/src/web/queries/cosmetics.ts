import { useQuery, useMutation } from '@tanstack/react-query';
import { client, orpc } from '@/lib/api';
import { authClient } from '@/lib/auth';
export function useCosmetics() {
  const user = authClient.useSession().data?.user;
  const query = useQuery({...orpc.cosmetics.inventory.queryOptions(),queryKey:['cosmetics',user?.id],enabled:!!user,staleTime:12_000,retry:false,
    refetchInterval:q=>q.state.data?.activeOffer?12_000:false});
  return {user,inventory:query};
}
export const useCheckout=()=>useMutation({mutationFn:({id}: {id:string;account:string})=>client.cosmetics.checkout({id})});
export function usePixPayment(id:string|undefined, userId:string|undefined){
  return useQuery({...orpc.cosmetics.payment.queryOptions({input:{id:id??''}}),queryKey:['cosmetic-pix',userId,id],enabled:!!id&&!!userId,
    refetchInterval:q=>q.state.data&&['approved','closed','reversed'].includes(q.state.data.status)?false:7000,retry:false});
}
