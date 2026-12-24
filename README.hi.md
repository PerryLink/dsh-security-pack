# dsh-security-pack

**अपनी प्रोफ़ाइल में शामिल करने से पहले किसी प्लगइन की सप्लाई चेन की जाँच करें।**

[简体中文](README.md) · [English](README.en.md) · [Español](README.es.md) · [Português](README.pt.md) · **हिन्दी** · [त्वरित शुरुआत](#त्वरित-शुरुआत) · [कॉन्फ़िगरेशन](#कॉन्फ़िगरेशन) · [अक्सर पूछे जाने वाले प्रश्न](#अक्सर-पूछे-जाने-वाले-प्रश्न)

[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-security-pack/verify.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-security-pack/actions/workflows/verify.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-security-pack?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-security-pack?ref=badge) [![OpenSSF Scorecard](https://api.securityscorecards.dev/projects/github.com/PerryLink/dsh-security-pack/badge)](https://securityscorecards.dev/viewer/?uri=github.com/PerryLink/dsh-security-pack)

<!-- automd:compat -->
DSH `>=0.4.0-alpha.1 <0.5.0-0` (अंतिम सत्यापित `0.4.0-alpha.1`) · Node `^22.19.0 || >=24.0.0` · Apache-2.0 · सामुदायिक प्लगइन, DeepSeek से असंबद्ध (पुराना स्कोप्ड पैकेज `@perrylink/dsh-skill-pack-security-provider` बंद किया गया है)
<!-- /automd:compat -->

![dsh-security-pack का वास्तविक टर्मिनल रन](docs/assets/dsh-security-pack-demo.gif)

*इस रिपॉजिटरी का वास्तविक टर्मिनल रीप्ले: `plugin_vet` लाइसेंस, SBOM, कमिट-पिनिंग, दुर्भावनापूर्ण पैटर्न और डेटा-जिम्मेदारी की जाँच करता है और पाँच-आयामी जोखिम कार्ड को पंक्ति-दर-पंक्ति प्रस्तुत करता है।*

## अवलोकन

`dsh-security-pack` DeepSeek Harness के लिए द्विभाषी सुरक्षा-ऑडिट कौशल पैक को शून्य-निर्भरता पूर्व-इंस्टॉल सप्लाई-चेन गेट के साथ जोड़ता है। आठ `SKILL.md` ऑडिट कौशल ट्राइएज, संपादित रिपोर्टिंग और सुधार क्रम सिखाते हैं, जबकि `provider/` पैकेज `plugin_vet` को पंजीकृत करता है जो निर्धारक स्थैतिक जाँच चलाकर पाँच-आयामी जोखिम निर्णय (`PASS` / `WARN` / `FAIL`) देता है।

प्रत्येक स्वचालित निष्कर्ष संबंधित कौशल अनुभाग का संदर्भ देता है ताकि एजेंट स्थैतिक जाँच से संरचित मैन्युअल अनुवर्ती कार्रवाई की ओर सुचारु रूप से बढ़ सकें।

## त्वरित शुरुआत

### 1. इंस्टॉल करें

```sh
dsh plugin --profile <name> add dsh-security-pack
```

### 2. गेट नीति कॉन्फ़िगर करें (वैकल्पिक)

डिफ़ॉल्ट सेटअप `vet.gate.policy: warn` के साथ `zh` कौशल संस्करण माउंट करता है। CI या इंस्टॉलर गेट से जोड़ते समय अपने प्रोफ़ाइल पैच में अंग्रेज़ी कौशल और कठोर `deny` निर्णय चुनें:

```yaml
- id: skill-pack-security
  name: dsh-security-pack
  config:
    language: en
    vet:
      gate:
        policy: deny
```

### 3. अपनी पहली सप्लाई-चेन जाँच चलाएँ

प्रोफ़ाइल पुनरारंभ करें और एजेंट से किसी GitHub `owner/repo` या स्थानीय प्लगइन पथ की जाँच करने को कहें:

> `PerryLink/dsh-mask` पर `plugin_vet` चलाएँ और उद्धृत सुरक्षा कौशलों का उपयोग करते हुए किसी भी अनुवर्ती जाँच का सारांश दें।

## मुख्य क्षमताएँ

- **आठ द्विभाषी ऑडिट कौशल**: `security-audit`, `secret-scan`, `dependency-audit`, `supply-chain-review`, `prompt-injection-review`, `threat-model`, `vuln-intel`, और `incident-response` शामिल हैं, प्रत्येक 300 पंक्तियों से कम और `references/` में गहन संदर्भों के साथ।
- **शून्य-निर्भरता पूर्व-इंस्टॉल स्कैनर (`plugin_vet`)**: कठोर टाइमआउट, `AbortSignal`, फ़ाइल-गणना और एक्सट्रैक्शन-बाइट बजट के भीतर एक बार GitHub टारबॉल फ़ेच करता है या स्थानीय निर्देशिका स्कैन करता है, और पाँच आयामों (लाइसेंस, स्रोत, निर्भरताएँ, बिल्ड स्क्रिप्ट्स, रखरखाव) को 0 से 100 तक स्कोर करता है।
- **SBOM और बाहरी कमजोरी स्कैनर**: pnpm, npm, या yarn लॉकफ़ाइलों से संस्करणित निर्भरता ट्री निकालता है; स्थानीय रूप से इंस्टॉल होने पर `osv-scanner` या `npm audit` आउटपुट को स्वचालित रूप से अपनाता है और स्रोत (`builtin` / `osv-scanner` / `npm-audit`) लेबल करता है।
- **कमिट SHA पिनिंग और दुर्भावनापूर्ण पैटर्न पहचान**: इंस्टॉल मैनिफ़ेस्ट और वर्कफ़्लो एक्शन में अपरिवर्तनीय 40-वर्ण कमिट SHA के बजाय परिवर्तनीय `@tag`/ब्रांच संदर्भों को चिह्नित करता है, तथा `preinstall`/`install`/`postinstall` स्क्रिप्ट्स, एक्सफ़िल्ट्रेशन डोमेन और अस्पष्ट पेलोड पकड़ता है।
- **निर्धारक डेटा-जिम्मेदारी ऑडिट**: संवेदनशील बिंदुओं (`agent/pre-step`, `tools/pre-execute`, `session/event`) पर अनियंत्रित लिसनर्स, अघोषित बाहरी एंडपॉइंट्स, विवरण-से-व्यवहार कवरेज और अंतर्निहित प्रॉम्प्ट-इंजेक्शन पेलोड की जाँच करता है, और `prompt-injection-review` का संदर्भ देता है।
- **सत्यापित पहचान बेंचमार्क**: `benchmark/RESULTS.md` में 38 नमूनों (20 दुर्भावनापूर्ण / 18 सुरक्षित) पर मूल्यांकन: Macro F1 `0.903`, Micro F1 `0.919`, FPR `0.000` (`install-scripts` 1.000, `network-exfil` 0.800, `obfuscation` 0.909)।

## यह कैसे काम करता है

![dsh-security-pack कार्यप्रवाह](docs/assets/dsh-security-pack-flow-v5-light.svg)

Cordis स्टार्टअप पर, `provider/` चुने गए भाषा संस्करण को `@deepseek-ai/dsh-skill-filesystem` के माध्यम से `ctx.skills` में माउंट करता है और `vet.enable` सत्य होने पर `plugin_vet` को `ctx.tools` में पंजीकृत करता है। `plugin_vet` चलाने पर यह कॉन्फ़िगर किए गए सुरक्षा बजट के भीतर लक्ष्य को डाउनलोड या पढ़ता है, सभी स्थैतिक जाँच चलाता है, पाँच जोखिम आयामों को स्कोर करता है, और `PASS`, `WARN`, या `FAIL` गेट निर्णय जारी करता है।

यह आधिकारिक `dsh-plugin-check` सत्यापनकर्ता (36 अनुबंध/गुणवत्ता जाँच) का पूरक है: `dsh-plugin-check` जाँचता है कि प्लगइन सही ढंग से बना है या नहीं, जबकि `plugin_vet` जाँचता है कि उसका स्रोत और सप्लाई चेन भरोसेमंद है या नहीं।

## कमांड, टूल्स और UI

| सतह | प्रकार | उद्देश्य |
|---|---|---|
| `plugin_vet` | टूल | कौशल संदर्भों के साथ पूर्व-इंस्टॉल सप्लाई-चेन स्कैनर (लाइसेंस / SBOM / कमिट पिनिंग / दुर्भावनापूर्ण पैटर्न / डेटा जिम्मेदारी / पाँच-आयामी जोखिम कार्ड) |
| `skill-pack-security` | कौशल प्रदाता | `skills/` (`zh`), `skills-en/` (`en`), या कस्टम `skillsDir` को `ctx.skills` में माउंट करता है |
| आठ `SKILL.md` कौशल | कौशल | `security-audit`, `secret-scan`, `dependency-audit`, `supply-chain-review`, `prompt-injection-review`, `threat-model`, `vuln-intel`, `incident-response` |
| पूर्व-इंस्टॉल गेट | गेट नीति | `vet.gate.policy: warn \| deny` कॉलर या CI द्वारा लागू किया जाने वाला संरचित निर्णय लौटाता है |

## कॉन्फ़िगरेशन

सात सबसे सामान्य कुंजियाँ नीचे दी गई हैं; सभी 14 कुंजियों और पूर्ण YAML स्निपेट के लिए [docs/configuration.md](docs/configuration.md) देखें।

| कुंजी | डिफ़ॉल्ट | अर्थ |
|---|---|---|
| `language` | `'zh'` | `ctx.skills` में माउंट किया गया कौशल संस्करण: `zh` (`skills/`) या `en` (`skills-en/`) |
| `skillsDir` | *(सेट नहीं)* | बंडल की गई द्विभाषी कौशल निर्देशिकाओं को ओवरराइड करने वाली कस्टम निर्देशिका |
| `vet.enable` | `true` | `plugin_vet` टूल को `ctx.tools` में पंजीकृत करता है |
| `vet.dataResponsibility` | `true` | निर्धारक डेटा-जिम्मेदारी जाँच चलाता है (संवेदनशील बिंदु, एंडपॉइंट खुलासा, अंतर्निहित इंजेक्शन) |
| `vet.externalScanners` | `true` | उपलब्ध होने पर स्थानीय `osv-scanner` या `npm audit` कमजोरी निष्कर्षों को प्राथमिकता देता है |
| `vet.gate.policy` | `'warn'` | गेट निर्णय नीति: `warn` (FAIL पर चेतावनी दें) या `deny` (अस्वीकृति निर्णय लौटाएँ) |
| `vet.timeoutMs` | `15000` | प्रति-कॉल फ़ेच और स्कैन टाइमआउट बजट (मिलीसेकंड में) |

## सुरक्षा सीमाएँ, अनुमतियाँ और सीमाएँ

- **घोषित अनुमतियाँ**: `files:read` (कौशल निर्देशिकाओं, स्थानीय पैकेज पथों और लॉकफ़ाइलों के लिए) और `network:fetch` (केवल GitHub `owner/repo` टारबॉल और मेटाडेटा फ़ेच करते समय)। यह कभी लक्ष्य रिपॉजिटरी में बदलाव नहीं करता या उपयोगकर्ता डेटा अपलोड नहीं करता।
- **सलाहकार बनाम अनिवार्य अवरोधन**: `vet.gate.policy: deny` सेट करने पर संरचित अस्वीकृति निर्णय मिलता है, लेकिन `plugin_vet` सीधे होस्ट `dsh plugin add` कमांड को नहीं रोकता; इंस्टॉलर या CI को निर्णय लागू करना होता है।
- **स्थैतिक विश्लेषण दायरा**: `plugin_vet` लक्ष्य पैकेज कोड चलाए बिना निर्धारक स्थैतिक जाँच करता है; यह मानव सुरक्षा समीक्षा का पूरक है, विकल्प नहीं।
- **संसाधन सुरक्षा सीमाएँ**: आर्काइव बम और अत्यधिक बड़े रिपॉजिटरी से बचाव के लिए `vet.maxFiles` (800), `vet.maxFileBytes` (256 KiB), और `vet.maxExtractBytes` (64 MiB) द्वारा सीमित।

## संगतता

| आयाम | आवश्यकता |
|---|---|
| DeepSeek Harness (`provider/` पैकेज) | `>=0.4.0-alpha.1 <0.5.0-0` (`0.1.2-rc.1` से `0.4.0-alpha.1` तक सत्यापित) |
| Node.js | `^22.19.0 \|\| >=24.0.0` |
| पीयर निर्भरताएँ | `@deepseek-ai/dsh-skill-filesystem`, `@deepseek-ai/dsh-tools` |
| जीवनचक्र | ट्रांज़ैक्शनल प्रोफ़ाइल-बंडल इंस्टॉल, प्रोफ़ाइल पुनरारंभ पर सक्रिय, `dispose` समर्थित |

## एक्सटेंशन और उन्नत उपयोग

- **कस्टम आंतरिक ऑडिट कौशल**: अंतर्निहित `plugin_vet` स्कैनर के साथ अपनी टीम की आंतरिक सुरक्षा प्लेबुक्स जोड़ने के लिए `skillsDir` को अपनी टीम की `SKILL.md` निर्देशिका पर इंगित करें।
- **CI सप्लाई-चेन गेट**: मर्ज से पहले जोखिम भरे प्लगइन जोड़ने से रोकने हेतु PR जाँच में `osv-scanner` या `npm audit` के साथ `vet.gate.policy: deny` पर `plugin_vet` चलाएँ।
- **क्रॉस-इकोसिस्टम कौशल फ्रंटमैटर**: `SKILL.md` फ्रंटमैटर (`name`, `description`, `whenToUse`) Claude Code कौशलों के साथ साझा पोर्टेबल सबसेट का उपयोग करता है; सभी सामग्री मूल है।
- **स्किल-रूट प्राथमिकता**: नाम टकराव में कम रैंक जीतती है: `project-dsh 100 < project-agents 200 < custom 300 < user-dsh 400 < user-agents 500`; custom 300 प्लगइन-पंजीकृत परत (जैसे वैकल्पिक `provider/`) है, न कि डिस्क रूट।

## अक्सर पूछे जाने वाले प्रश्न

### केवल स्कैनर के बजाय कौशल और टूल दोनों क्यों दिए गए हैं?

स्कैनर दोहराई जाने योग्य यांत्रिक जाँच चलाता है, जबकि कौशल व्याख्या, फ़ॉल्स-पॉज़िटिव ट्राइएज, संपादित रिपोर्टिंग और सुधार क्रम का मार्गदर्शन करते हैं। `plugin_vet` स्थैतिक भाग को स्वचालित करता है और प्रत्येक निष्कर्ष को संबंधित कौशल अनुभाग से जोड़ता है।

### क्या `vet.gate.policy: deny` स्वचालित रूप से `dsh plugin add` को ब्लॉक करता है?

नहीं। टूल होस्ट CLI को बाधित किए बिना संरचित अस्वीकृति निर्णय लौटाता है; आपका इंस्टॉलर, अनुमोदन कार्यप्रवाह या CI चरण निर्णय लागू करता है।

### क्या यह `osv-scanner` या `npm audit` इंस्टॉल किए बिना काम करता है?

हाँ। `plugin_vet` में शून्य रनटाइम निर्भरताएँ हैं और यह अंतर्निहित लॉकफ़ाइल SBOM और स्थैतिक जाँच पर वापस आ जाता है, तथा कमजोरी स्रोत के रूप में `builtin` रिपोर्ट करता है।

### क्या मैं विशिष्ट जाँच अक्षम कर सकता हूँ या प्रति परिनियोजन बजट समायोजित कर सकता हूँ?

हाँ। डेटा-जिम्मेदारी जाँच छोड़ने के लिए `vet.dataResponsibility: false` सेट करें, या `vet.timeoutMs` तथा `vet.maxFindingsPerCheck` समायोजित करें; सभी 14 कुंजियों के लिए [docs/configuration.md](docs/configuration.md) देखें।

## पारिस्थितिकी तंत्र और अंतरसंचालनीयता

- `dsh-plugin-check` के साथ मिलकर काम करता है ताकि अनुबंध सत्यापन और सप्लाई-चेन जाँच साथ-साथ चलें।
- बिना किसी टूल-नाम या सेवा टकराव के उसी प्रोफ़ाइल में [dsh-mask](https://github.com/PerryLink/dsh-mask) और [dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules) के साथ सुचारु रूप से जुड़ता है।
- परिवार के सभी 99 प्लगइन्स [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

मुख्य रिपॉजिटरी: [PerryLink/dsh-security-pack](https://github.com/PerryLink/dsh-security-pack) ([Gitee मिरर](https://gitee.com/perrylink/dsh-security-pack))। समस्याएँ [Issues](https://github.com/PerryLink/dsh-security-pack/issues) पर रिपोर्ट करें।

```sh
pnpm run check
pnpm run check:readmes
cd provider && pnpm test
```

लाइसेंस: [Apache-2.0](LICENSE)।

<!-- automd:footer -->
<!-- /automd:footer -->
