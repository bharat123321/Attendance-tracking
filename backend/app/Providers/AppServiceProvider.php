<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Register middleware alias for role checks if Kernel is not available to edit
        try {
            $router = $this->app->make(\Illuminate\Routing\Router::class);
            $router->aliasMiddleware('role', \App\Http\Middleware\EnsureRole::class);
        } catch (\Throwable $e) {
            // ignore — if router not available, routes can still reference middleware by full class
        }
    }
}
