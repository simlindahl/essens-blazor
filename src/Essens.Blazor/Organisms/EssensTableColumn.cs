namespace Essens.Blazor.Organisms;

public sealed record EssensTableColumn<TRow>(string Key, string Label, Func<TRow, string> Value, bool Sortable = false);
