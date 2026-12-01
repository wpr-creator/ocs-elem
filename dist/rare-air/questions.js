/* Accepted answers only. Fuel is calculated from the attributed English-usage data in frequency.js. */
const rareAirQuestions = [
  [
    "Name a pet that could live in a home.",
    "dog|cat|fish|hamster|rabbit|bird|guinea pig|gerbil|parakeet|gecko|turtle|ferret|chinchilla|bearded dragon|mouse|rat|snake|lizard|canary|cockatiel|budgie|parrot|hedgehog|tarantula|frog|tortoise|goldfish|axolotl|newt|salamander"
  ],
  [
    "Name an animal that lives in the ocean.",
    "fish|shark|whale|dolphin|octopus|crab|sea turtle|jellyfish|seahorse|eel|squid|seal|walrus|lobster|clam|sea star|orca|stingray|manatee|shrimp|pufferfish|coral|sea otter|swordfish|tuna|sea lion|anemone|sea anemone|sea cucumber|sea urchin|urchin|oyster|mussel|scallop|cuttlefish|manta ray|ray|barracuda|marlin|sailfish|anchovy|sardine|cod|halibut|flounder|salmon|penguin|krill|barnacle|plankton|sponge"
  ],
  [
    "Name a fruit with seeds or a pit.",
    "apple|orange|watermelon|lemon|pear|grape|kiwi|papaya|pomegranate|passion fruit|cantaloupe|guava|dragon fruit|lime|cucumber|tomato|fig|peach|plum|cherry|apricot|nectarine|mango|avocado|blueberry|grapefruit|tangerine|mandarin|squash|pumpkin|pepper|bell pepper|eggplant|date|olive|persimmon|raspberry|blackberry|strawberry"
  ],
  [
    "Name something people can wear on their feet.",
    "shoes|socks|boots|sandals|slippers|cleats|skates|flippers|snowshoes|flip flops|moccasins|sneakers|ballet shoes|swim fins|rain boots|hiking boots|tennis shoes|running shoes|heels|high heels|clogs|loafers|tap shoes|ice skates|roller skates|rollerblades|slipper|slip ons"
  ],
  [
    "Name something you could use to make a picture.",
    "pencil|crayon|marker|paint|pen|colored pencil|chalk|charcoal|pastel|ink|watercolor|collage|stencil|stamp|camera|tablet|paintbrush|sponge|finger|glue|paper|computer|phone|photograph|photo|scissors|leaves|flower|sand|clay|yarn|string|fabric|tissue paper|stickers|printer|digital camera|rocks|stones|colored pens|oil pastel|acrylic paint|watercolor paint"
  ],
  [
    "Name a food you could put on a sandwich.",
    "cheese|ham|turkey|lettuce|tomato|peanut butter|jelly|cucumber|avocado|hummus|mustard|pickles|tuna|sprouts|egg|bacon|chicken|salami|mayonnaise|onion|spinach|roast beef|tofu|butter|jam|bread|meatball|meat|pepperoni|pastrami|pesto|chocolate spread|nutella|banana|apple|falafel|bologna|sausage|coleslaw|barbecue sauce|ketchup|sauce|cream cheese|mozzarella|salmon|sardines|potato chips|chips|steak|mushroom|chickpeas"
  ],
  [
    "Name something people ride to get to another place.",
    "car|bus|bike|train|airplane|boat|scooter|subway|ferry|helicopter|horse|skateboard|sled|canoe|kayak|gondola|motorcycle|van|truck|taxi|skis|skates|rocket|camel|ship|wheelchair|roller skates|rollerblades|snowboard|snowmobile|jet ski|tricycle|unicycle|tram|trolley|hot air balloon|cable car|limousine|minivan|rickshaw|elephant|donkey|mule|ATV|golf cart|wagon|raft|toboggan"
  ],
  [
    "Name an animal you might see on a farm.",
    "cow|pig|chicken|horse|sheep|goat|duck|dog|cat|llama|alpaca|donkey|turkey|goose|bee|rabbit|mule|quail|rooster|hen|pony|barn owl|peacock|pigeon|mouse|rat|catfish|fish|guinea fowl|emu|ostrich|bison|buffalo|yak|camel|deer|earthworm|worm|barn cat|border collie|sheepdog|cattle|bull|calf|lamb|piglet|kid|chick|duckling"
  ],
  [
    "Name something you might pack for a day at the beach.",
    "towel|sunscreen|swimsuit|water|bucket|shovel|hat|snack|goggles|umbrella|cooler|kite|flip flops|rash guard|sunglasses|volleyball|boogie board|sand toys|blanket|chair|life jacket|sandals|surfboard|book|sandwich|fruit|ball|beach ball|water bottle|shoes|tent|beach tent|paddle|paddleboard|fishing rod|camera|phone|beach bag|bag|first aid kit|sandwiches|food|juice|swim trunks|swimming trunks|mask|snorkel"
  ],
  [
    "Name something that makes its own light.",
    "sun|star|lamp|flashlight|candle|fire|light bulb|firefly|lightning|lantern|glow stick|headlight|phone|screen|campfire|night light|traffic light|spark|laser|television|tv|lava|match|matchstick|lighter|fireworks|firework|torch|LED|light emitting diode|computer|tablet|glowing mushroom|anglerfish|neon sign|neon light|streetlight|brake light|taillight|glowworm|stove|meteor|shooting star|sparkler|lighthouse|projector"
  ],
  [
    "Name a musical instrument someone can play.",
    "piano|guitar|drum|violin|flute|trumpet|cello|ukulele|tuba|harp|xylophone|clarinet|harmonica|tambourine|banjo|oboe|trombone|saxophone|triangle|maracas|recorder|accordion|bass|cymbals|bassoon|piccolo|french horn|euphonium|bugle|cornet|organ|keyboard|synthesizer|electric guitar|bass guitar|double bass|viola|mandolin|sitar|bagpipes|bongo|bongos|conga|djembe|steel drum|gong|castanets|kazoo|ocarina|pan flute|glockenspiel|vibraphone|erhu|koto"
  ],
  [
    "Name something you might see in a park.",
    "tree|grass|bench|swing|slide|flowers|playground|dog|bird|fountain|picnic table|squirrel|duck|pond|statue|bike rack|monkey bars|trail|butterfly|trash can|basketball hoop|sandbox|bridge|restroom|kite|path|people|person|child|children|runner|jogger|soccer field|baseball field|tree stump|rock|bee|ant|worm|water|lake|stream|river|lizard|raccoon|deer|gopher|rabbit|parking lot|parking space|sign|sprinkler|hose|water fountain|drinking fountain|picnic blanket|barbecue|grill"
  ],
  [
    "Name a bird that can fly.",
    "pigeon|eagle|owl|crow|sparrow|duck|parrot|falcon|hawk|hummingbird|heron|pelican|robin|finch|goose|woodpecker|seagull|raven|flamingo|albatross|stork|crane|toucan|blue jay|vulture|swallow|chickadee|goldfinch|cardinal|canary|budgie|parakeet|cockatiel|cockatoo|macaw|turkey|peacock|quail|pheasant|dove|swift|magpie|kingfisher|tern|puffin|chicken|hen|rooster|starling|mockingbird|osprey|sandpiper|kestrel|condor"
  ],
  [
    "Name something you can use to tell the time.",
    "clock|watch|phone|sundial|hourglass|timer|computer|tablet|stopwatch|alarm clock|oven|microwave|radio|smartwatch|wall clock|wristwatch|digital clock|analog clock|grandfather clock|pocket watch|clock tower|car clock|dashboard|television|tv|sun"
  ],
  [
    "Name a food people often eat for breakfast.",
    "eggs|toast|cereal|pancakes|waffles|oatmeal|yogurt|muffin|bagel|granola|hash browns|breakfast burrito|smoothie|congee|tamale|fruit|banana|bacon|sausage|croissant|chilaquiles|rice|porridge|tortilla|avocado toast|beans|potatoes|cheese|cottage cheese|toast with jam|jam|peanut butter|crepe|donut|scone|biscuit|english muffin|grits|fried rice|noodles|soup|miso soup|dosa|idli|arepa|empanada|bread|pita|french toast|scrambled eggs|boiled egg|omelet|frittata"
  ],
  [
    "Name something you could build with snow.",
    "snowman|snowball|snow fort|igloo|snow sculpture|snow castle|snow wall|snow maze|snow ramp|snow chair|snow house|snow tunnel|snow animal|snow dog|snow cat|snow rabbit|snow penguin|snow turtle|snow rocket|snow robot|snow tower|snow bridge|snow hill|snow slide|snow village|snow igloo|snow cave|snow mountain|snow bench|snow pyramid|snow dinosaur|snow train|snow person|snow family"
  ],
  [
    "Name something you can find in a kitchen.",
    "fridge|oven|stove|sink|table|plate|cup|spoon|fork|food|whisk|colander|spatula|blender|measuring cup|rolling pin|kettle|grater|toaster|microwave|cutting board|ladle|pot|pan|refrigerator|frying pan|dishwasher|knife|bowl|mug|glass|bottle|water|soap|sponge|dish towel|towel|napkin|paper towel|cabinet|cupboard|drawer|counter|countertop|freezer|air fryer|rice cooker|slow cooker|pressure cooker|mixer|can opener|bottle opener|coffee maker|tea|coffee|bread|fruit|salt|pepper|spice|apron|scale|oven mitt|trash can|trash bag|timer|cookbook|box|cereal box|bag|pantry|cereal|sugar|flour|rice|pasta|oil"
  ],
  [
    "Name a place where people borrow or read books.",
    "library|school|classroom|home|bookstore|bookshop|bookmobile|reading nook|little free library|park|bedroom|living room|bus|train|book club|cafe|car|couch|sofa|porch|patio|garden|backyard|yard|campsite|tent|beach|airplane|airport|waiting room|hospital|doctor office|doctors office|office|school bus|coffee shop|laundromat|hotel|tree house|bunk bed|reading corner"
  ],
  [
    "Name an animal that has a shell.",
    "turtle|snail|crab|clam|tortoise|oyster|mussel|lobster|hermit crab|scallop|nautilus|abalone|crawfish|shrimp|conch|whelk|limpet|periwinkle|cockle|horseshoe crab|prawn|crayfish|crawdad|sea snail|land snail|chiton|barnacle"
  ],
  [
    "Name something used in a sport or playground game.",
    "ball|bat|glove|racket|net|jump rope|helmet|puck|skateboard|frisbee|hula hoop|goal|cone|shin guards|goggles|whistle|paddle|cleats|bow|hockey stick|beanbag|chalk|basketball|football|soccer ball|tennis ball|baseball|softball|volleyball|kickball|dodgeball|tetherball|ping pong ball|tennis racket|badminton racket|shuttlecock|baton|bowling ball|bowling pin|golf ball|golf club|lacrosse stick|cricket bat|rugby ball|water bottle|stopwatch|uniform|jersey|kneepad|elbow pad|padding|hoop|ring|balance beam|trampoline|mat|gym mat"
  ],
  [
    "Name a kind of weather you might experience.",
    "rain|snow|sunshine|wind|fog|hail|sleet|drizzle|freezing rain|flurries|blizzard|thunderstorm|storm|lightning|thunder|tornado|hurricane|mist|squall|sandstorm|dust storm|heat wave|frost|ice storm|cloudy|sunny|windy|rainy|snowy|foggy|cold|hot|warm|cool|overcast"
  ],
  [
    "Name an insect you might see outside.",
    "ant|bee|butterfly|fly|ladybug|mosquito|dragonfly|beetle|moth|grasshopper|cricket|wasp|firefly|cicada|earwig|termite|aphid|gnat|cockroach|praying mantis|damselfly|stick insect|walking stick|leaf insect|katydid|lacewing|mayfly|silverfish|weevil|dung beetle|stink bug|water strider|water boatman|flea"
  ],
  [
    "Name something a person can read.",
    "book|sign|letter|magazine|newspaper|menu|recipe|map|comic|poem|label|directions|note|poster|text message|email|comic book|ebook|screen|calendar|song lyrics|billboard|street sign|road sign|stop sign|subtitles|caption|captions|subtitle|website|web page|blog|article|dictionary|encyclopedia|atlas|journal|diary|postcard|greeting card|invitation|ticket|receipt|advertisement|ad|cereal box|fortune cookie|fortune|braille|sheet music|music|scoreboard|t shirt|button|instructions|manual|report|story|novel|textbook|bill|certificate|speech|script|comic strip|warning|notice|bulletin board|passport|address|name|word|sentence|paragraph|number|price tag|shopping list|grocery list|to do list|list|homework|worksheet|assignment|test|quiz|puzzle|riddle|crossword|package|box|shirt|bus schedule|schedule|license plate|street name|birthday card|thank you card|business card|bookmark|signpost|ribbon|medal|trophy|nutrition label"
  ],
  [
    "Name something often made of wood.",
    "chair|table|door|pencil|fence|desk|bookshelf|shelf|chopsticks|cutting board|birdhouse|wooden spoon|cabin|violin|guitar|bench|tree house|crate|ladder|bed|ruler|toothpick|popsicle stick|chest|trunk|box|picture frame|frame|baseball bat|bat|cricket bat|hockey stick|paddle|canoe|boat|ship|deck|porch|floor|floorboard|roof|roof beam|beam|rafter|log cabin|wooden toy|toy block|block|drumstick|drum|chess piece|chessboard|game board|skateboard|door frame|window frame|handle|hammer handle|broom handle|broom|pallet|barrel|cork|sawdust"
  ],
  [
    "Name an animal that has a long tail.",
    "cat|dog|monkey|lizard|mouse|rat|squirrel|kangaroo|lemur|fox|raccoon|opossum|possum|iguana|gecko|chameleon|cheetah|leopard|lion|tiger|horse|cow|crocodile|alligator|peacock|parrot|otter|beaver|ferret|gerbil|chinchilla|ringtail|quokka|platypus|dinosaur"
  ],
  [
    "Name an animal that can jump.",
    "frog|rabbit|kangaroo|cat|dog|grasshopper|cricket|flea|toad|wallaby|gazelle|deer|antelope|goat|horse|fox|coyote|mouse|rat|squirrel|lemur|monkey|dolphin|salmon|trout|penguin|spider|jumping spider|jerboa|impala|puma|cougar|snow leopard"
  ],
  [
    "Name something that has wheels.",
    "car|bike|bus|truck|scooter|skateboard|wheelchair|stroller|wagon|suitcase|roller skates|rollerblades|shopping cart|cart|train|airplane|helicopter|tractor|tricycle|unicycle|motorcycle|van|taxi|race car|go kart|lawn mower|wheelbarrow|office chair|desk chair|toy car|fire engine|ambulance|trash truck|robot|vacuum|segway"
  ],
  [
    "Name something round.",
    "ball|circle|coin|wheel|plate|orange|marble|globe|planet|sun|moon|clock|pizza|cookie|pancake|donut|button|ring|hoop|hula hoop|bubble|bead|pearl|grape|blueberry|cherry|pea|melon|watermelon|lid|cap|penny|nickel|dime|quarter|disc|CD|frisbee|tire|sphere|basketball|soccer ball"
  ],
  [
    "Name something you can open.",
    "door|window|book|box|bag|envelope|letter|present|gift|jar|bottle|can|tin|fridge|refrigerator|freezer|oven|microwave|drawer|cabinet|cupboard|gate|fence gate|lunchbox|backpack|suitcase|purse|wallet|umbrella|mouth|eyes|hand|laptop|computer|app|package|parcel|curtain|blinds|tent|zipper|lock|padlock|notebook|folder"
  ],
  [
    "Name something you can close.",
    "door|window|book|box|bag|drawer|cabinet|cupboard|gate|lunchbox|backpack|suitcase|purse|wallet|umbrella|mouth|eyes|hand|laptop|computer|app|jar|bottle|lid|curtain|blinds|tent|zipper|lock|padlock|notebook|folder|fridge|refrigerator|freezer|oven|microwave|shop|store|garage|garage door"
  ],
  [
    "Name something you can drink.",
    "water|milk|juice|soda|tea|coffee|hot chocolate|lemonade|smoothie|milkshake|shake|coconut water|orange juice|apple juice|grape juice|fruit punch|punch|iced tea|sparkling water|seltzer|chocolate milk|strawberry milk|oat milk|soy milk|almond milk|broth|soup|horchata|lassi|kefir|yogurt drink|sports drink|cider|apple cider"
  ],
  [
    "Name a vegetable people eat.",
    "carrot|broccoli|corn|peas|potato|lettuce|cucumber|tomato|pepper|bell pepper|onion|garlic|spinach|kale|cabbage|celery|cauliflower|zucchini|squash|pumpkin|eggplant|radish|turnip|beet|beetroot|asparagus|artichoke|okra|green bean|bean|sweet potato|yam|leek|scallion|chard|bok choy|brussels sprout|parsnip|fennel|rutabaga|snow pea|snap pea"
  ],
  [
    "Name something you might carry in a backpack.",
    "book|pencil|paper|lunchbox|folder|water bottle|notebook|binder|eraser|crayon|marker|pen|colored pencil|pencil box|pencil case|ruler|glue stick|scissors|homework|worksheet|lunch|snack|sandwich|apple|banana|jacket|sweater|hoodie|hat|gloves|mittens|umbrella|raincoat|tablet|laptop|charger|headphones|earbuds|tissues|hand sanitizer|planner|calendar|key|wallet|library book|toy"
  ],
  [
    "Name something you could use to clean.",
    "soap|water|sponge|broom|towel|mop|vacuum|brush|scrub brush|toothbrush|dish brush|cloth|rag|washcloth|paper towel|napkin|duster|dustpan|bucket|spray bottle|detergent|dish soap|dishwasher|washing machine|laundry soap|shampoo|squeegee|wipe|disinfecting wipe|baby wipe|cleaner|vinegar|baking soda|hose|scrubber|steel wool|feather duster"
  ],
  [
    "Name something that helps people stay dry in the rain.",
    "umbrella|raincoat|boots|jacket|rain boots|rain hat|hat|hood|poncho|rain poncho|rain pants|roof|house|building|shelter|tent|awning|canopy|gazebo|porch|car|bus|garage|tarp|tarpaulin|waterproof coat|coat|wellies|rubber boots|rain suit|rain jacket"
  ],
  [
    "Name something you could find at a playground.",
    "swing|slide|monkey bars|sandbox|ball|children|seesaw|teeter totter|climbing frame|jungle gym|ladder|rope|climbing wall|tunnel|merry go round|roundabout|bench|picnic table|fence|gate|tree|grass|sand|wood chips|mulch|rubber mat|hopscotch|tetherball|basketball hoop|water fountain|trash can|sign|bridge|playhouse|spring rider|zip line|balance beam|scooter|bike"
  ],
  [
    "Name something that can float on water.",
    "boat|leaf|rubber duck|ball|wood|ship|canoe|kayak|raft|paddleboard|surfboard|pool noodle|life jacket|life ring|inner tube|float|cork|ice|ice cube|iceberg|log|stick|branch|plastic bottle|bottle cap|sponge|feather|foam|styrofoam|paper boat|lily pad|water lily|duck|goose|swan|buoy|beach ball|oil|pumice"
  ],
  [
    "Name something people use to stay warm.",
    "coat|jacket|blanket|sweater|hat|gloves|mittens|scarf|socks|boots|hoodie|sweatshirt|vest|earmuffs|thermal shirt|thermal underwear|long johns|sleeping bag|quilt|comforter|duvet|heater|fire|fireplace|campfire|furnace|hot water bottle|heating pad|hand warmer|hot chocolate|tea|soup|warm drink|pants|tights|fleece|cardigan|beanie"
  ],
  [
    "Name a place people can swim.",
    "pool|ocean|lake|beach|river|pond|sea|bay|lagoon|cove|swimming pool|public pool|indoor pool|outdoor pool|water park|reservoir|creek|stream|hot spring|tidal pool|leisure center|recreation center|gym|hotel|backyard|summer camp|cenote|lido"
  ],
  [
    "Name something people use to measure.",
    "ruler|tape measure|scale|measuring cup|measuring spoon|thermometer|yardstick|meterstick|measuring tape|stopwatch|clock|watch|timer|calendar|protractor|compass|trundle wheel|balance|balance scale|kitchen scale|bathroom scale|rain gauge|speedometer|odometer|pedometer|measuring jug|beaker|graduated cylinder|sundial|hourglass|sextant|barometer|anemometer"
  ],
  [
    "Name a job someone can do.",
    "teacher|doctor|nurse|firefighter|police officer|chef|cook|baker|farmer|driver|bus driver|truck driver|pilot|astronaut|scientist|engineer|artist|musician|singer|actor|dancer|writer|author|librarian|dentist|veterinarian|vet|zookeeper|builder|carpenter|plumber|electrician|mechanic|mail carrier|postal worker|cashier|shopkeeper|server|waiter|waitress|barber|hairdresser|gardener|coach|athlete|programmer|coder|architect|cleaner|janitor|lifeguard|paramedic|photographer|designer|tailor|translator"
  ],
  [
    "Name something you might see in the night sky.",
    "moon|star|cloud|airplane|planet|meteor|shooting star|comet|satellite|space station|milky way|constellation|venus|mars|jupiter|saturn|mercury|uranus|neptune|aurora|northern lights|southern lights|lightning|helicopter|rocket|firework|drone|bat|owl|bird|meteor shower|eclipse|moonbow"
  ],
  [
    "Name something you can do with your hands.",
    "clap|wave|write|draw|hold|grab|paint|color|build|stack|count|point|snap|tap|knock|throw|catch|bounce|roll|push|pull|lift|carry|wash|scrub|cook|bake|knead|stir|mix|cut|fold|weave|sew|knit|crochet|tie|untie|sign|sign language|play piano|play guitar|squeeze|hug|shake|high five|pet|type|dig|plant|sculpt|mold|touch|feel"
  ],
  [
    "Name something you might hear at school.",
    "bell|teacher|talking|music|children|voice|voices|laughter|laughing|footsteps|clapping|singing|piano|drum|whistle|announcement|intercom|fire alarm|alarm|timer|clock|pencil|writing|typing|keyboard|chair|door|doorbell|squeak|cough|sneeze|sneezing|snoring|bus|rain|wind|bird|playground|recess|reading|story|classmates|friends|shouting|cheering|humming|air conditioner|fan"
  ],
  [
    "Name something that has a handle.",
    "door|cup|mug|bag|basket|suitcase|backpack|purse|briefcase|lunchbox|bucket|pail|pan|pot|kettle|teapot|pitcher|jug|spoon|fork|knife|toothbrush|hairbrush|brush|broom|mop|rake|shovel|hammer|screwdriver|saw|umbrella|drawer|cabinet|fridge|refrigerator|faucet|tap|window|wagon|stroller|shopping cart|wheelbarrow|bike|scooter|tennis racket|racket|paddle|jump rope|flashlight|lantern"
  ],
  [
    "Name something you could put in a garden.",
    "flower|tree|seed|plant|vegetable|carrot|lettuce|tomato|corn|potato|bean|pea|pepper|pumpkin|squash|strawberry|herb|basil|mint|rosemary|thyme|parsley|sunflower|rose|daisy|tulip|lavender|grass|bush|shrub|soil|dirt|compost|mulch|fertilizer|water|rock|stone|path|bench|birdbath|birdhouse|fountain|pond|pot|planter|trellis|fence|sign|scarecrow|gnome|wind chime|stepping stone|hose"
  ],
  [
    "Name a toy someone could play with.",
    "ball|doll|car|blocks|teddy bear|stuffed animal|puzzle|board game|card game|cards|marble|yo yo|top|spinning top|kite|jump rope|hula hoop|frisbee|slinky|toy train|train|toy truck|truck|toy dinosaur|dinosaur|action figure|puppet|robot|toy robot|Lego|building bricks|play dough|clay|slime|bubble wand|bubbles|rubber duck|toy boat|boat|toy airplane|airplane|scooter|bike|skateboard|roller skates|jacks|dominoes|dollhouse|race track|toy kitchen|toy food|finger puppet"
  ],
  [
    "Name something you could use to hold water.",
    "cup|bottle|bucket|bowl|glass|mug|pitcher|jug|jar|vase|pot|pan|kettle|teapot|watering can|can|tin|tub|bathtub|sink|pool|pond|tank|fish tank|aquarium|barrel|basin|pail|canteen|thermos|flask|measuring cup|measuring jug|beaker|test tube|syringe|balloon|water balloon|bag|plastic bag|sponge|shell|coconut shell|trough|reservoir|dam"
  ]
];
