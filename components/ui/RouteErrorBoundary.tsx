import { isRouteErrorResponse, Link, useRouteError } from "react-router-dom";

export function RouteErrorBoundary() {
  const error = useRouteError();

  let title = "Something went wrong";
  let message = "An unexpected error occurred while loading this page.";

  if (isRouteErrorResponse(error)) {
    title = `${error.status} ${error.statusText || "Error"}`;
    message = error.data?.message || "We couldn't complete that request.";
  } else if (error instanceof Error) {
    message = error.message;
  }

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
      <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">{message}</p>
      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium"
        >
          Try again
        </button>
        <Link
          to="/"
          className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}