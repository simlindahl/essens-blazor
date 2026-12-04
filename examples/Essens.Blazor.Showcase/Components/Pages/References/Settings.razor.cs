using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;
using Essens.Blazor.Atoms;

namespace Essens.Blazor.Showcase.Components.Pages.References;

public partial class Settings
{
    private const string StorageKey = "essens-blazor-reference-settings";
    private static readonly (string Title, string Description)[] Cards =
    [
        ("Sammanfattning", "Få veckans viktigaste uppdateringar i ett utskick."),
        ("Påminnelser", "Få ett meddelande när en uppgift behöver din uppmärksamhet.")
    ];

    [Inject] private IJSRuntime JS { get; set; } = default!;

    private readonly Preferences _draft = new();
    private EssensButton? _save;
    private string? _message;
    private bool _saveFailed;
    private bool _saving;

    private EssensMorphIconState SaveIcon => _saving ? EssensMorphIconState.Saving
        : _message is not null ? EssensMorphIconState.Saved
        : EssensMorphIconState.Save;

    protected override async Task OnInitializedAsync()
    {
        try
        {
            var stored = await JS.InvokeAsync<string?>("localStorage.getItem", StorageKey);
            if (stored?.Split(',') is [var summary, var reminders])
            {
                _draft.WeeklySummary = summary == "1";
                _draft.Reminders = reminders == "1";
            }
        }
        catch (JSException)
        {
            // Settings can still be edited when browser storage is unavailable.
        }
    }

    private async Task SaveAsync()
    {
        if (_saving)
        {
            return;
        }

        _saving = true;
        _message = null;
        _saveFailed = false;
        var summary = _draft.WeeklySummary ? "1" : "0";
        var reminders = _draft.Reminders ? "1" : "0";
        try
        {
            await JS.InvokeVoidAsync("localStorage.setItem", StorageKey, $"{summary},{reminders}");
            _saveFailed = false;
            _message = "Inställningarna sparades.";
        }
        catch (JSException)
        {
            _saveFailed = true;
        }
        finally
        {
            _saving = false;
        }
    }

    private void ResetSaveConfirmation()
    {
        _message = null;
    }

    private async Task DismissAsync()
    {
        _message = null;
        if (_save is not null)
        {
            await _save.FocusAsync();
        }
    }

    private sealed class Preferences
    {
        public bool WeeklySummary { get; set; }
        public bool Reminders { get; set; }
    }
}
