using Essens.Blazor.Molecules;
using Essens.Blazor.Organisms;

namespace Essens.Blazor.Showcase.Components.Pages.References;

public partial class Resources
{
    private static readonly IReadOnlyList<EssensSelectOption<string>> Categories =
    [
        new("Alla", "Alla"),
        new("Design", "Design"),
        new("Kod", "Kod")
    ];

    private static readonly IReadOnlyList<EssensTableColumn<Resource>> Columns =
    [
        new("name", "Namn", item => item.Name, Sortable: true),
        new("category", "Kategori", item => item.Category, Sortable: true),
        new("format", "Format", item => item.Format)
    ];

    private static readonly Resource[] Catalog =
    [
        new("Ikonkatalog", "Design", "Galleri"),
        new("Rörelseprofil", "Design", "Guide"),
        new("Komponentpaket", "Kod", "Paket"),
        new("Färgguide", "Design", "Guide")
    ];

    private string _draftSearch = "";
    private string _appliedSearch = "";
    private string _category = "Alla";
    private EssensTableSort? _sort;
    private bool _loading;
    private bool _failed;
    private bool _failNext;

    private IReadOnlyList<Resource> Rows
    {
        get
        {
            var rows = Catalog.Where(item =>
                (_category == "Alla" || item.Category == _category) &&
                item.Name.Contains(_appliedSearch, StringComparison.CurrentCultureIgnoreCase));

            if (_sort is null)
            {
                return rows.ToArray();
            }

            Func<Resource, string> key = _sort.Key == "category" ? item => item.Category : item => item.Name;
            return (_sort.Descending ? rows.OrderByDescending(key) : rows.OrderBy(key)).ToArray();
        }
    }

    private string ResultCount => Rows.Count == 1 ? "1 resurs" : $"{Rows.Count} resurser";

    private void ApplySearch(string query) => _appliedSearch = query.Trim();

    private void ClearFilters()
    {
        _draftSearch = _appliedSearch = "";
        _category = "Alla";
    }

    private async Task ReloadAsync()
    {
        if (_loading)
        {
            return;
        }

        var fail = _failNext;
        _failNext = false;
        _loading = true;
        _failed = false;
        await Task.Delay(650);
        _failed = fail;
        _loading = false;
    }

    private sealed record Resource(string Name, string Category, string Format);
}
