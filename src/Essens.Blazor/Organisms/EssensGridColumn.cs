using Microsoft.AspNetCore.Components;

namespace Essens.Blazor.Organisms;

/// <summary>A column displays a text value or a custom cell such as an editor.</summary>
public sealed record EssensGridColumn<TRow>(string Key, string Label, Func<TRow, string> Value,
    RenderFragment<TRow>? Cell = null);
