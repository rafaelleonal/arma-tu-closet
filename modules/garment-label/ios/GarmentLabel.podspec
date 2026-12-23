require 'json'

package = JSON.parse(File.read(File.join(__dir__, '..', 'package.json')))

Pod::Spec.new do |s|
  s.name           = 'GarmentLabel'
  s.version        = package['version']
  s.summary        = package['description']
  s.description    = package['description']
  s.license        = package['license']
  s.author         = package['author']
  s.homepage       = package['homepage']
  s.platforms      = {
    :ios => '16.4'
  }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  s.source_files = "**/*.{h,m,swift}"
  target_config = {
    'DEFINES_MODULE' => 'YES',
    'SWIFT_COMPILATION_MODE' => 'wholemodule'
  }
  # Opt in only while installing pods for the dedicated shopping beta.
  if ENV['TENUE_SHOPPING_BETA'] == '1'
    target_config['SWIFT_ACTIVE_COMPILATION_CONDITIONS'] = '$(inherited) TENUE_SHOPPING_BETA'
  end
  s.pod_target_xcconfig = target_config
end
