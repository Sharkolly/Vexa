import {
  useQuery,
  useMutation,
  useQueryClient,
  // useInfiniteQuery,
} from "@tanstack/react-query";
import { postLoginForm } from "../api/post";
import { fetchProductsByCategory, getRequest } from "../api/get";

import { AxiosError } from "axios";
import { isAxiosError } from "axios";
import API from "../api/api";
import toast from "react-hot-toast";

type ApiErrorBody = {
  message?: string;
  status?: boolean;
  type?: string;
};
// import Swal from "sweetalert2";

//get user
// export const useQueryUserFunction = () => {
//   const pathname = window.location.pathname;

//   // Disable fetching for auth routes
//   // console.log(pathname);

//   const enabled = !['/shop', '/services', '/products/product',].includes(pathname);

//   console.log(enabled);
//   const { data, error, isLoading, refetch } = useQuery({
//     queryKey: ["user"],
//     queryFn: async () => {
//       try {
//         const response = await API.get("/user", {
//           withCredentials: true,
//           headers: { "Cache-Control": "no-cache" },
//         });
//         return response.data;
//       } catch (error) {
//         const axiosError = error as AxiosError<{ message?: string }>;
//         // throw new Error(
//         //   axiosError.response?.data?.message || "An unexpected error occurred.",
//         // );
//         console.log('Redirecting');
//         if (axiosError) {
//           window.location.href = "/login";
//         }
//         console.log('Redirecting');
//         console.log(axiosError);
//       }
//     },
//     enabled,
//     retry: 4,
//   });
//   return { data, error, isLoading, refetch };
// };

export const useQueryUserFunction = () => {
  const pathname = window.location.pathname;

  const disabledRoutes = ["/login", "/signup"];

  const enabled = !disabledRoutes.includes(pathname);

  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["user"],
    queryFn: async () => {
      try {
        const response = await API.get("/user", {
          withCredentials: true,
          headers: { "Cache-Control": "no-cache" },
        });
        return response.data;
      } catch (error) {
        
        if (error) {
          const axiosError = error as AxiosError<{ message?: string }>;
          if (axiosError.status === 404) {
            localStorage.removeItem("token");
            window.location.href = "/login";
          }
          if (error instanceof AxiosError && error.response?.status === 429) {
            toast.error(
              error.response?.data?.message ||
                "Too many requests. Try again later.",
            );
          }
          return axiosError;
        }
      }
    },
    enabled,
    retry: 4,
  });

  return { data, error, isLoading, refetch };
};

export const useQueryProduct = (url: string, queryKey?: string) => {
  const { data, error, isLoading, refetch, isError, isFetching } = useQuery({
    queryKey: ["products", queryKey ?? url] as [string, string],
    queryFn: async (context) => {
      try {
        return await getRequest(context);
      } catch (err: unknown) {
        console.log(err);
        const axiosErr = isAxiosError<ApiErrorBody>(err)
          ? (err as AxiosError<ApiErrorBody>)
          : null;

        const status = axiosErr?.response?.status;
        const message =
          status === 429
            ? axiosErr?.response?.data?.message ||
              "Too many requests. Try again later."
            : axiosErr?.response?.data?.message ||
              "An unexpected error occurred.";

        toast.error(message);
        throw err; // ✅ lets React Query set isError & error properly
      }
    },
  });

  return { data, error, refetch, isLoading, isError, isFetching };
};

// export const useSearchProductPagination = (url: string) => {
//   const {
//     data,
//     isLoading,
//     isFetching,
//     isError,
//   } = useQuery({
//     queryKey: ["products", url],
//     queryFn: () => SearchProducts(url),
//   });

//   return {
//     data,
//     isLoading,
//     isFetching,
//     isError,
//   };
// };

export const useProductsByCategory = (
  category: string | undefined,
  page: number,
) => {
  const { data, isLoading, isFetching, isError } = useQuery({
    queryKey: ["products", category, page],

    queryFn: () => fetchProductsByCategory(category ?? "", page),

    enabled: !!category,
  });

  return {
    data,
    isLoading,
    isFetching,
    isError,
  };
};

export const useMutationContactMessageFunction = (queryKey: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (loginDetails: { email: string; password: string }) =>
      postLoginForm(loginDetails),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
    },
  });
};
