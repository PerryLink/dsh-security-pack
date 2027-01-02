# dsh-security-pack

**प्रोफ़ाइल में प्लगइन जोड़ने से पहले उसकी सप्लाई चेन की पूरी जांच करें।**

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · सामुदायिक प्लगइन (DeepSeek से असंबद्ध)
<!-- /automd:compat -->

![dsh-security-pack वास्तविक टर्मिनल रन](docs/assets/dsh-security-pack-demo.gif)

*`plugin_vet` द्वारा लाइसेंस, SBOM, commit पिनिंग, दुर्भावनापूर्ण पैटर्न और डेटा-जिम्मेदारी जांच चलाकर पाँच-आयामी जोखिम कार्ड दिखाने का वास्तविक रिप्ले।*

## परिचय

`dsh-security-pack` DeepSeek Harness के लिए द्विभाषी सुरक्षा-ऑडिट स्किल पैक और शून्य-निर्भरता प्री-इंस्टॉल सप्लाई-चेन गेट को जोड़ता है। आठ `SKILL.md` ऑडिट स्किल्स मूल्यांकन व सुधार क्रम सिखाती हैं, जबकि `provider/` का `plugin_vet` टूल स्थैतिक जांच चलाकर पाँच-आयामी जोखिम निर्णय (`PASS` / `WARN` / `FAIL`) देता है।

प्रत्येक स्वचालित निष्कर्ष संबंधित स्किल अनुभाग का हवाला देता है।

## त्वरित शुरुआत

### 1. इंस्टॉल

```sh
dsh plugin --profile <name> add dsh-security-pack
```

### 2. गेट नीति कॉन्फ़िगर करें (वैकल्पिक)

डिफ़ॉल्ट रूप से `zh` स्किल्स और `vet.gate.policy: warn` सक्रिय होते हैं। CI या इंस्टॉलर गेट में `FAIL` पर अस्वीकृति निर्णय के लिए `deny` सेट करें:

```yaml
- id: skill-pack-security
  name: dsh-security-pack
  config:
    language: en
    vet:
      gate:
        policy: deny
```

### 3. पहली सप्लाई-चेन जांच चलाएँ

प्रोफ़ाइल पुनः आरंभ करें और एजेंट से GitHub `owner/repo` या स्थानीय प्लगइन पथ जांचने को कहें:

> `PerryLink/dsh-mask` पर `plugin_vet` चलाएँ और उद्धृत सुरक्षा स्किल्स के आधार पर अनुवर्ती जांच का सारांश दें।

## मुख्य क्षमताएँ

- **आठ द्विभाषी ऑडिट स्किल्स**: `security-audit`, `secret-scan`, `dependency-audit`, `supply-chain-review`, `prompt-injection-review`, `threat-model`, `vuln-intel`, और `incident-response`।
- **शून्य-निर्भरता प्री-इंस्टॉल स्कैनर (`plugin_vet`)**: सख्त टाइमआउट, फ़ाइल-संख्या और एक्सट्रैक्शन-बाइट सीमाओं के भीतर GitHub tarball या स्थानीय निर्देशिका की जांच कर 5 आयामों को 0–100 स्कोर देता है।
- **SBOM और बाहरी भेद्यता स्कैनर**: pnpm/npm/yarn लॉकफ़ाइल से निर्भरता ट्री निकालता है और स्थानीय `osv-scanner` या `npm audit` उपलब्ध होने पर उन्हें अपनाता है।
- **अपरिवर्तनीय commit SHA पिनिंग व दुर्भावनापूर्ण पैटर्न**: 40-वर्ण SHA पिनिंग की कमी, इंस्टॉल स्क्रिप्ट्स, एक्सफ़िल्ट्रेशन डोमेन और अस्पष्ट पेलोड पकड़ता है।
- **नियतात्मक डेटा-जिम्मेदारी ऑडिट**: संवेदनशील seams, अघोषित आउटबाउंड एंडपॉइंट और प्रॉम्प्ट-इंजेक्शन पेलोड जांचता है।
- **सत्यापित डिटेक्शन बेंचमार्क**: 38 सैंपल पर Macro F1 `0.903`, Micro F1 `0.919`, FPR `0.000`।

## कार्यप्रणाली

![dsh-security-pack वर्कफ़्लो](docs/assets/dsh-security-pack-flow-v5-light.svg)

Cordis स्टार्टअप पर `provider/` चयनित भाषा की 8 स्किल्स को `ctx.skills` में माउंट करता है और `vet.enable` होने पर `plugin_vet` को `ctx.tools` में पंजीकृत करता है। यह `dsh-plugin-check` के साथ पूरक रूप से कार्य करता है।

## कमांड, टूल्स और UI

| सतह | प्रकार | उद्देश्य |
| --- | --- | --- |
| `plugin_vet` | Tool | प्री-इंस्टॉल सप्लाई-चेन स्कैनर (लाइसेंस / SBOM / commit पिनिंग / दुर्भावनापूर्ण पैटर्न / डेटा-जिम्मेदारी / 5-आयामी जोखिम कार्ड) |
| `skill-pack-security` | Skill Provider | `language` या `skillsDir` के अनुसार 8 स्किल्स को `ctx.skills` में माउंट करता है |
| आठ `SKILL.md` स्किल्स | Skills | `security-audit`, `secret-scan`, `dependency-audit`, `supply-chain-review`, `prompt-injection-review`, `threat-model`, `vuln-intel`, `incident-response` |
| प्री-इंस्टॉल गेट | Gate Policy | `vet.gate.policy: warn \| deny` संरचित निर्णय लौटाता है |

## कॉन्फ़िगरेशन

सबसे सामान्य 7 कुंजियाँ नीचे हैं; सभी 14 कुंजियों के लिए [docs/configuration.md](docs/configuration.md) देखें।

| कुंजी | डिफ़ॉल्ट | अर्थ |
| --- | --- | --- |
| `language` | `'zh'` | माउंट की गई स्किल भाषा: `zh` (`skills/`) या `en` (`skills-en/`) |
| `skillsDir` | *(अनसेट)* | बंडल की गई स्किल्स को ओवरराइड करने वाली कस्टम निर्देशिका |
| `vet.enable` | `true` | `ctx.tools` में `plugin_vet` टूल पंजीकृत करें |
| `vet.dataResponsibility` | `true` | नियतात्मक डेटा-जिम्मेदारी जांच चलाएँ |
| `vet.externalScanners` | `true` | उपलब्ध होने पर स्थानीय `osv-scanner` या `npm audit` परिणाम अपनाएँ |
| `vet.gate.policy` | `'warn'` | गेट निर्णय नीति: `warn` या `deny` |
| `vet.timeoutMs` | `15000` | प्रति-कॉल फ़ेच और स्कैन टाइमआउट बजट (मिलीसेकंड) |

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **घोषित अनुमतियाँ**: `files:read` और `network:fetch` (केवल GitHub tarball/मेटाडेटा हेतु)। लक्ष्य रिपॉजिटरी में कोई बदलाव या निजी डेटा अपलोड नहीं।
- **सलाहकार बनाम बाध्यकारी अवरोध**: `deny` संरचित अस्वीकृति निर्णय लौटाता है, पर `dsh plugin add` को स्वयं नहीं रोकता।
- **स्थैतिक विश्लेषण सीमा**: लक्ष्य कोड निष्पादित नहीं किया जाता; यह मानव सुरक्षा समीक्षा का पूरक है।
- **संसाधन सीमाएँ**: अधिकतम 800 फ़ाइलें, 256 KiB प्रति फ़ाइल, 64 MiB कुल एक्सट्रैक्शन।

## संगतता

| आयाम | आवश्यकता |
| --- | --- |
| DeepSeek Harness (`provider/` पैकेज) | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Peer निर्भरताएँ | `@deepseek-ai/dsh-skill-filesystem`, `@deepseek-ai/dsh-tools` |
| जीवनचक्र | लेन-देन profile-bundle इंस्टॉल, प्रोफ़ाइल रीस्टार्ट पर सक्रिय, `dispose` समर्थित |

## विस्तार और उन्नत उपयोग

- **कस्टम आंतरिक ऑडिट स्किल्स**: अपनी टीम की `SKILL.md` निर्देशिका के लिए `skillsDir` सेट करें।
- **CI सप्लाई-चेन गेट**: PR जांच में `vet.gate.policy: deny` के साथ चलाएँ।
- **स्किल-रूट प्राथमिकता**: कम रैंक जीतता है: `project-dsh 100 < project-agents 200 < custom 300 < user-dsh 400 < user-agents 500`।

## FAQ

### केवल स्कैनर के बजाय स्किल्स और टूल दोनों क्यों दिए गए हैं?

स्कैनर दोहराने योग्य यांत्रिक जांच करता है, जबकि स्किल्स व्याख्या, फॉल्स-पॉजिटिव छंटाई और सुधार क्रम का मार्गदर्शन करती हैं।

### क्या `vet.gate.policy: deny` स्वचालित रूप से `dsh plugin add` को रोक देता है?

नहीं। यह संरचित अस्वीकृति निर्णय लौटाता है जिसे इंस्टॉलर या CI लागू करता है।

### क्या यह `osv-scanner` या `npm audit` के बिना काम करता है?

हाँ। यह शून्य निर्भरता के साथ अंतर्निहित लॉकफ़ाइल SBOM और स्थैतिक जांच पर फ़ॉलबैक करता है (`builtin`)।

### क्या मैं जांच या बजट को अनुकूलित कर सकता हूँ?

हाँ। `vet.dataResponsibility: false`, `vet.timeoutMs` या `vet.maxFindingsPerCheck` सेट करें।

## पारिस्थितिकी तंत्र और अंतरसंचालनीयता

- अनुबंध और सप्लाई-चेन जांच साथ चलाने के लिए `dsh-plugin-check` के साथ पूरक है।
- `dsh-mask` और `dsh-permission-rules` के साथ बिना टकराव के कार्य करता है।
- पूर्ण सूची [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

मुख्य रिपॉजिटरी: `PerryLink/dsh-security-pack`।

```sh
pnpm run check
pnpm run check:readmes
cd provider && pnpm test
```

लाइसेंस: [Apache-2.0](LICENSE)।
