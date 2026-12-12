using CourseCatalog.Api.Data;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace CourseCatalog.Api.Tests;

public sealed class CatalogApiFactory : WebApplicationFactory<Program>, IAsyncLifetime
{
    private const string TestDatabaseName = "CourseCatalog_Tests";

    private readonly string testConnectionString = BuildTestConnectionString();

    public async Task InitializeAsync()
    {
        using var scope = Services.CreateScope();
        var catalog = scope.ServiceProvider.GetRequiredService<CatalogDbContext>();
        var databaseName = catalog.Database.GetDbConnection().Database;
        if (databaseName != TestDatabaseName)
        {
            throw new InvalidOperationException($"Tests must run against {TestDatabaseName}, not {databaseName}.");
        }

        await catalog.Database.EnsureDeletedAsync();
        await catalog.Database.MigrateAsync();
    }

    Task IAsyncLifetime.DisposeAsync() => Task.CompletedTask;

    protected override void ConfigureWebHost(IWebHostBuilder builder) =>
        builder.UseSetting("ConnectionStrings:CourseCatalog", testConnectionString);

    private static string BuildTestConnectionString()
    {
        using var appFactory = new WebApplicationFactory<Program>();
        var appConnectionString = appFactory.Services
            .GetRequiredService<IConfiguration>()
            .GetConnectionString("CourseCatalog");

        return new SqlConnectionStringBuilder(appConnectionString) { InitialCatalog = TestDatabaseName }.ConnectionString;
    }
}
