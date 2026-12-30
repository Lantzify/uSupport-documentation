Task SendEmail(string toAddress, string subject, string templateViewPath, object model);
uSupportSettings GetSettings();
uSupportSettings Get(Guid id);
uSupportSettings Create(uSupportSettingsSchema settings);
uSupportSettings Update(uSupportSettingsSchema settings);
void Delete(Guid id);
