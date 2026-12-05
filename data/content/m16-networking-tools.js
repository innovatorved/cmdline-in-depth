window.MODULE_CONTENT = window.MODULE_CONTENT || {};
window.MODULE_CONTENT["m16"] = Object.assign(window.MODULE_CONTENT["m16"] || {}, {
  "ip-addresses-and-interfaces": {
    title: "IP Addresses & Interfaces",
    intuition: "<p>A network interface is the place where a machine attaches to a network, and an IP address is the label that interface uses to be reached. Every machine has at least one interface, and the loopback interface lo is the one that always exists, reaches the machine itself, and never leaves it. The ip command from the iproute2 package shows all of this, and it is the modern replacement for the older ifconfig.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Interfaces are names for a path</h2>' +
      '<p>An interface is a kernel object that sends and receives packets. Physical network cards, Wi-Fi adapters, virtual Ethernet pairs for containers, and the loopback device all appear as interfaces. Each one has a name, such as eth0 or wlan0, and a state. A packet that leaves the machine goes out through one interface, chosen by the routing table, which the next unit covers.</p>' +
      '<p>The loopback interface is special. It carries traffic from the machine to itself, so a program that connects to 127.0.0.1 never touches a cable. Because it always exists on Linux, it is the safest place to practice. The lab machine for this course has only loopback, which is enough to learn most of the tools in this module.</p>' +
      '<h2>Reading addresses with ip</h2>' +
      '<p>The compact view of every interface is <code>ip -br addr</code>. The brief flag prints one line per interface with its name, its state, and its addresses. The state UNKNOWN for loopback is normal, because loopback has no link light to report.</p>' +
      '<pre><code class="language-bash">ip -br addr</code></pre>' +
      '<p>In the lab, the output has one line for lo, with the state UNKNOWN and the address 127.0.0.1/8. The number after the slash is the prefix length. A /8 means the first eight bits identify the network, so the whole 127.x.x.x range belongs to the loopback network.</p>' +
      '<h2>Understanding prefix length</h2>' +
      '<p>An address with a prefix length, such as 192.168.1.20/24, names two things at once: the host address and the network it lives in. A /24 means the first 24 bits are the network and the last 8 bits identify the host, so 256 addresses share that network. The shorter the prefix, the larger the network. Two machines on the same network can reach each other directly. Machines on different networks need a router.</p>' +
      '<table><thead><tr><th>Prefix</th><th>Addresses in the block</th><th>Typical use</th></tr></thead><tbody>' +
      '<tr><td>/8</td><td>16,777,216</td><td>The whole loopback range 127.0.0.0/8</td></tr>' +
      '<tr><td>/24</td><td>256</td><td>A small home or office network</td></tr>' +
      '<tr><td>/32</td><td>1</td><td>A single host route</td></tr>' +
      '</tbody></table>' +
      '<h2>Showing one interface in detail</h2>' +
      '<p>To see the full details of one interface, name it. The output includes the link layer address, the MTU, which is the largest packet the interface sends without splitting, and flags such as LOOPBACK and UP.</p>' +
      '<pre><code class="language-bash">ip addr show lo</code></pre>' +
      '<p>The flags field lists what the interface is doing. The mtu value on loopback is large, because nothing is transmitted over a wire. Use the same command with a real interface name on a normal machine to read its MTU and its addresses in one place.</p>' +
      '<h2>Interfaces are up or down</h2>' +
      '<p>An interface can be administratively down, which means it will not send or receive, or up. The ip tool changes that state with <code>ip link set</code>, which requires root privileges on most systems. Unprivileged users can read the state, which is what this unit asks you to do. A down interface still has its addresses, which can confuse people who expect an address to mean the interface works.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>The older ifconfig command is not installed in this lab image, and it is absent from many modern systems. The ip command does everything it did and more, so learn ip.</p></div>' +
      '<h2>Hands-on: read the loopback</h2>' +
      '<p>Run the two commands below. The first shows every interface in brief form, and the second shows the detail of loopback with its prefix. Compare the address in both outputs.</p>' +
      '<pre><code class="language-bash">ip -br addr\nip -4 addr show lo</code></pre>' +
      '<p>The lines show 127.0.0.1/8 in both places. The lab asks you to save the brief output for lo to a file, which practices reading one field from the command.</p>' +
      '</div>',
    keyTakeaways: [
      "An interface is the kernel attachment point for a network, and loopback lo always exists and carries traffic only to the machine itself.",
      "ip -br addr prints one line per interface with its state and addresses, and ip addr show NAME prints the detail of one interface.",
      "The number after the slash in an address is the prefix length, which says how many bits identify the network.",
      "UNKNOWN state on loopback is normal, and an address on a down interface does not mean the interface can send traffic."
    ],
    furtherReading: [
      { title: "ip(8) and iproute2 documentation (Linux man-pages index)", url: "https://man7.org/linux/man-pages/man7/man-pages.7.html" },
      { title: "Linux kernel documentation: networking", url: "https://docs.kernel.org/networking/index.html" },
      { title: "ip(8) in the Linux man-pages project", url: "https://man7.org/linux/man-pages/man8/ip.8.html" }
    ]
  },
  "routes-and-dns-resolution": {
    title: "Routes & DNS Resolution",
    intuition: "<p>Before a program can connect to a name such as example.com, two things must happen: the name must become an IP address, and the kernel must know which interface and gateway to use for that address. The first step is name resolution, which reads /etc/hosts and the resolver configuration. The second is routing, which is a table the kernel consults for every packet. Both are small files or tables, and both explain many failures that look like a broken network.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The routing table</h2>' +
      '<p>The kernel keeps a routing table that maps destination networks to the interface and gateway that should carry the packet. The most specific match wins. A route for a /24 beats a route for a /8 that covers the same address, and the default route, written 0.0.0.0/0, matches everything that no other route matches. The default route usually points at a router, which is the gateway for traffic that leaves the local network.</p>' +
      '<pre><code class="language-bash">ip route</code></pre>' +
      '<p>On a typical laptop, this prints a default route through the Wi-Fi interface and a route for the local subnet. On the lab machine there is no default route, so the command prints nothing. That is an accurate reading of the situation: the machine has no path to any other network, only to itself through loopback. A program that tries to reach an outside address will fail with a network unreachable error, which is what you would expect in this environment.</p>' +
      '<h2>Name resolution order</h2>' +
      '<p>The C library resolves names in an order set by /etc/nsswitch.conf. On most Linux systems the hosts line checks /etc/hosts first and then DNS. The /etc/hosts file is a plain table of addresses and names. Local names such as localhost come from it, and it overrides DNS when both have an entry.</p>' +
      '<pre><code class="language-bash">getent hosts localhost</code></pre>' +
      '<p>The getent command performs the same lookup a program would perform, using the configured order, so it is a more honest test than reading a file. The output shows the address or addresses for localhost, which can include the IPv6 loopback ::1 as well as 127.0.0.1.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>When a name does not resolve, run getent hosts name first. If getent fails too, the problem is in the system resolver or the network, not in the tool you were using.</p></div>' +
      '<h2>The resolver configuration</h2>' +
      '<p>DNS queries go to the servers listed in /etc/resolv.conf, with nameserver lines, and optional search domains that are appended to short names. A short name such as db is first tried as db with each search domain added. This explains why a name works on one network and fails on another when the search list differs.</p>' +
      '<pre><code class="language-bash">cat /etc/resolv.conf</code></pre>' +
      '<p>If the file is absent or has no nameserver line, DNS lookups fail. On the lab machine the file is not useful for real names, because the machine has no network. Learn the format anyway, because it is the first file to check on any machine where names do not resolve.</p>' +
      '<h2>Reading the kernel routing table as a file</h2>' +
      '<p>The same routing table is exposed by the kernel under /proc/net/route. The file has a header line and one line per route, with fields in hexadecimal. The header is the most useful part for a reader, because it names the columns. Reading it is a good way to confirm that the ip tool is not hiding something.</p>' +
      '<pre><code class="language-bash">head -1 /proc/net/route</code></pre>' +
      '<p>The first line names the columns: Iface, Destination, Gateway, and so on. Fields in this file are in hexadecimal and in the byte order of the host, so do not read addresses from it by eye. Use ip route for that.</p>' +
      '<h2>Failures and what they mean</h2>' +
      '<p>Three failure types are worth separating. A name that does not resolve points to resolution. A name that resolves to an address but times out points to routing or a firewall. A connection refused error means the address was reached and nothing listens on the port. The next units cover the ports and sockets involved in the last case.</p>' +
      '<h2>Hands-on: read the name and route data</h2>' +
      '<p>Run the lookup and the route listing below. Notice which one has output and which one is empty on this machine, and think about what each result says about the network.</p>' +
      '<pre><code class="language-bash">getent hosts localhost\nip route\nhead -1 /proc/net/route</code></pre>' +
      '<p>The first command prints the loopback addresses. The second prints nothing, because there is no route. The third prints the column names. The lab asks you to save the lookup and the header line, so the results are in files you can read again.</p>' +
      '</div>',
    keyTakeaways: [
      "The kernel routing table picks the most specific matching route, and the default route 0.0.0.0/0 handles traffic that no other route matches.",
      "Name resolution follows nsswitch order, usually /etc/hosts before DNS, and getent hosts performs the same lookup a program would do.",
      "/etc/resolv.conf lists the DNS servers and search domains that short names use.",
      "An empty ip route on this lab machine is accurate, because the machine has no route beyond loopback."
    ],
    furtherReading: [
      { title: "Linux kernel documentation: networking", url: "https://docs.kernel.org/networking/index.html" },
      { title: "Linux man-pages: hosts(5), resolv.conf(5) and nsswitch.conf(5) index", url: "https://man7.org/linux/man-pages/man7/man-pages.7.html" },
      { title: "GNU C Library: Name Service Switch", url: "https://www.gnu.org/software/libc/manual/html_node/Name-Service-Switch.html" }
    ]
  },
  "sockets-and-ports-with-ss": {
    title: "Sockets & Ports with ss",
    intuition: "<p>A socket is the kernel object that a program uses to send and receive data over a network. A socket is identified by a local address and port, and for a connection also by a remote address and port. A port is a number between 1 and 65535 that lets many programs share one IP address. The ss command lists the sockets the kernel knows about, and it replaces the older netstat in modern systems.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Addresses and ports</h2>' +
      '<p>A TCP connection is named by four values: the local address and port, and the remote address and port. A server listens on one local port, and each client connection gets its own socket on the server, so many clients can talk to one port at the same time. The port number alone does not identify a connection; the full four-tuple does.</p>' +
      '<p>Port numbers below 1024 are the well-known range, reserved for system services, and binding to them normally requires root. Ports from 1024 upward are available to ordinary users. The client side usually gets a random high port chosen by the kernel.</p>' +
      '<h2>Listing sockets with ss</h2>' +
      '<p>The flags you will use most are <code>-t</code> for TCP, <code>-u</code> for UDP, <code>-l</code> for listening sockets, <code>-n</code> to print numbers instead of service names, and <code>-a</code> for all sockets. Combined, <code>ss -tln</code> lists TCP ports where a server waits for connections.</p>' +
      '<pre><code class="language-bash">ss -tan</code></pre>' +
      '<p>The first line is the header: State, Recv-Q, Send-Q, Local Address:Port, and Peer Address:Port. Each later line is one socket. On the lab machine the output may contain only the header, because no server is running. The header alone is still a useful sample, because it shows the layout you would read on a busy server.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>In this lab image, ss does not always show a listener that a test program has just opened. Do not depend on ss output to prove a port is open. Test the port by connecting to it, as the next section shows.</p></div>' +
      '<h2>States of a connection</h2>' +
      '<p>Each TCP socket has a state. LISTEN means the socket is waiting for connections. ESTAB means a connection is open. TIME-WAIT means the local side has closed and the kernel is holding the record briefly so that late packets are not misdelivered. Reading the state tells you whether a service is waiting or a client is connected.</p>' +
      '<h2>Testing a port by connecting</h2>' +
      '<p>Bash can open TCP connections without any extra program. The path /dev/tcp/HOST/PORT is special: redirecting to it opens a connection, and the redirection fails when nothing listens. This is a dependable test, because it asks the kernel to complete the handshake.</p>' +
      '<pre><code class="language-bash">bash -c \'exec 3&lt;&gt;/dev/tcp/127.0.0.1/9999\' 2&gt;/dev/null; echo "status=$?"</code></pre>' +
      '<p>If nothing listens on port 9999 the status is 1, which means connection refused. If a server is listening, the status is 0. The exec with 3 opens the connection on file descriptor 3, and closing it happens when the bash process exits.</p>' +
      '<h2>Who owns the port</h2>' +
      '<p>To find which process owns a socket on a normal Linux system, ss can print process information with the -p option. That works only for sockets your user is allowed to inspect, and it does not change what the socket does. Use it when two programs fight over a port and you need the name of the one that holds it.</p>' +
      '<h2>Hands-on: write the socket listing to a file</h2>' +
      '<p>Run the commands below. The first saves the TCP socket table, and the second tests whether anything listens on port 9999. The lab asks you to save both results in your home directory.</p>' +
      '<pre><code class="language-bash">ss -tan &gt; sockets.txt\nhead -1 sockets.txt</code></pre>' +
      '<p>The file starts with the header line. The lab checks the header and asks you to record a port test as well.</p>' +
      '</div>',
    keyTakeaways: [
      "A socket is identified by local and remote addresses and ports, and each accepted client connection gets its own socket on the server.",
      "ss -tln lists TCP listening sockets and ss -tan lists all TCP sockets, and it replaces netstat on modern systems.",
      "Connecting through /dev/tcp is a reliable port test: a refused connection means nothing listens on that port.",
      "In this lab image ss may not show a listener, so confirm a port by connecting to it."
    ],
    furtherReading: [
      { title: "ss(8) in the Linux man-pages project", url: "https://man7.org/linux/man-pages/man8/ss.8.html" },
      { title: "Linux man-pages: socket(7)", url: "https://man7.org/linux/man-pages/man7/man-pages.7.html" },
      { title: "Bash Reference Manual: Redirections (/dev/tcp)", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },
  "http-from-the-shell-with-curl": {
    title: "HTTP from the Shell with curl",
    intuition: "<p>HTTP is a text protocol. A client sends a request line such as GET /index.html followed by headers, and the server answers with a status line, headers, and a body. The curl tool builds those messages for you and prints the answer. Knowing the raw text behind it makes curl's output readable, and lets you debug a server even when curl is not installed.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The shape of a request</h2>' +
      '<p>An HTTP/1.1 request starts with a request line that names the method, the path, and the version. The headers follow, one per line, and a blank line ends the headers. Lines end with a carriage return and a line feed, written as \\r\\n. The Host header is required in HTTP/1.1, because one server can host many sites.</p>' +
      '<p>The raw request for a page is the text below. Each line is sent exactly as written, and the blank line at the end is what tells the server the request is complete.</p>' +
      '<pre><code class="language-text">GET /index.html HTTP/1.1\\r\\nHost: example.com\\r\\nUser-Agent: manual\\r\\nConnection: close\\r\\n\\r\\n</code></pre>' +
      '<h2>The shape of a response</h2>' +
      '<p>The response starts with a status line, such as HTTP/1.1 200 OK. The three-digit code is what programs check. Codes in the 200 range mean success, 300 range mean redirection, 400 range mean the client asked for something the server will not give, and 500 range mean the server failed. The reason phrase after the code is for people, and programs should not depend on it.</p>' +
      '<pre><code class="language-text">HTTP/1.1 404 Not Found\\r\\nContent-Type: text/plain\\r\\n\\r\\nnot here\\r\\n</code></pre>' +
      '<p>This sample response means the path does not exist. The status line is the first line of the output, and the second field, 404, is the value a script should test.</p>' +
      '<h2>Reading the status code in a shell script</h2>' +
      '<p>To get the code from a saved response, take the first line and print the second field. The head command reads the first line, and awk prints the field. This works on any response file you have, including one that curl saved.</p>' +
      '<pre><code class="language-bash">head -1 response.txt | awk \'{print $2}\'</code></pre>' +
      '<p>For the sample above, the command prints 404. A script can compare that value and decide what to do, which is the first step in checking a service in a health probe.</p>' +
      '<h2>What curl adds</h2>' +
      '<p>The curl tool performs the same steps with a real connection. Its common flags are <code>-s</code> for silent output, <code>-i</code> to include the headers, <code>-o</code> to write the body to a file, and <code>-I</code> to send a HEAD request that returns only the headers. A typical call looks like the command below, which is shown as reference text because curl is not part of this lab image and the lab machine has no network.</p>' +
      '<pre><code class="language-text">curl -i https://example.com/</code></pre>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>Run curl on your own machine when you want to reach real websites. Outside this lab, the commands in this unit work as written, but the lab image has no network and no curl.</p></div>' +
      '<h2>Local tests with bash</h2>' +
      '<p>When no HTTP client is available, the raw request can be sent through /dev/tcp to a server on the same machine. The server must already be listening, and the response comes back on the same connection. The lab image has no HTTP server, so this unit only shows the pattern: open the descriptor, write the request, and read the reply.</p>' +
      '<pre><code class="language-text">exec 3&lt;&gt;/dev/tcp/127.0.0.1/8080\nprintf "GET / HTTP/1.1\\r\\nHost: localhost\\r\\nConnection: close\\r\\n\\r\\n" &gt;&amp;3\ncat &lt;&amp;3</code></pre>' +
      '<h2>Hands-on: keep the status code</h2>' +
      '<p>The lab gives you a saved response with a 404 status. Your task is to extract the status code with the pipeline from this unit and write it to a file. The same pipeline works on any saved response, and on real responses from curl with the -i flag.</p>' +
      '</div>',
    keyTakeaways: [
      "An HTTP request is plain text with a request line, headers, and a blank line, and lines end with CRLF.",
      "The status line of a response carries the three-digit code, and scripts should test the code rather than the reason phrase.",
      "head -1 with awk on the status line extracts the code from any saved response without an HTTP client.",
      "curl is a reference tool here: the lab image has no curl and no network, so use the raw-text pattern to practice."
    ],
    furtherReading: [
      { title: "GNU Coreutils Manual: head", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "Bash Reference Manual: Redirections", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "GNU Coreutils Manual: head and tail", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },
  "raw-tcp-with-netcat": {
    title: "Raw TCP with nc",
    intuition: "<p>Netcat is the tool that connects standard input and output to a network socket. The client side sends whatever it reads, and the server side writes whatever it receives. Because it moves bytes without knowing any protocol, it is the simplest way to test a service, to send a line to a port, or to receive one. The lab image includes the BusyBox version of nc, which covers the basic listen and connect modes.</p>",
    content: '<div class="lesson-content">' +
      '<h2>What netcat does</h2>' +
      '<p>A TCP connection is a two-way byte stream. Netcat makes one end of that stream and attaches it to a file descriptor. In connect mode it opens a connection to a host and port, sends the bytes it reads from standard input, and writes the bytes it receives to standard output. In listen mode it waits for one connection and does the same on the other side.</p>' +
      '<p>Because it has no protocol of its own, netcat is a good check for whether a port accepts connections and what it sends first. Many services announce themselves with a greeting line, which you can see with netcat before you know the protocol.</p>' +
      '<h2>Listening on a port</h2>' +
      '<p>The BusyBox version accepts the -l flag to listen and -p to choose the port. Listening blocks until a client connects. To keep the example safe, the listener in this unit runs under the timeout command, which stops it after a set number of seconds even if no client arrives.</p>' +
      '<pre><code class="language-bash">timeout 5 busybox nc -l -p 9124 &gt; received.txt &amp;</code></pre>' +
      '<p>The listener runs in the background and writes whatever it receives into received.txt. The timeout stops it after five seconds, so a forgotten listener cannot hold the port open for long.</p>' +
      '<h2>Sending a line</h2>' +
      '<p>A client connects by giving the host and port. The text to send comes from standard input, typically from printf or from a file. When standard input reaches end of file, netcat closes the connection, which lets the server finish.</p>' +
      '<pre><code class="language-bash">printf "hello\\n" | busybox nc 127.0.0.1 9124</code></pre>' +
      '<p>Run the listener first and then the client, in that order, so that the port is open when the client connects. The listener then writes hello into the file. If the listener started after the client, the client would fail with connection refused.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Netcat has no authentication and sends everything in clear text. Never run an open listener on a machine that other people can reach, and never send passwords or keys through it.</p></div>' +
      '<h2>Testing a port without sending data</h2>' +
      '<p>To test whether a port is open, you can try a connection and immediately close it. Bash does this without any extra program, using the /dev/tcp path from the sockets unit. The redirection either succeeds or fails, and the status tells you which.</p>' +
      '<pre><code class="language-bash">bash -c \'exec 3&lt;&gt;/dev/tcp/127.0.0.1/9999\' 2&gt;/dev/null; echo "status=$?"</code></pre>' +
      '<p>The status is 1 when nothing listens on port 9999. The message about connection refused goes to standard error, which the redirection hides here so the status line is easy to read.</p>' +
      '<h2>Netcat and the other tools</h2>' +
      '<p>The full netcat programs have more options, such as keeping the listener open for many clients and sending files in both directions. Their options differ between versions. Check the help of the version installed on your machine rather than copying flags from another system. The BusyBox nc on the lab machine supports the listen and connect forms shown here.</p>' +
      '<h2>Hands-on: a one-line exchange</h2>' +
      '<p>The lab asks you to start a listener, send the word hello through it, and save what the listener received. The solution runs the same steps, so you can compare. The important habit is starting the listener before the client.</p>' +
      '<pre><code class="language-bash">timeout 5 busybox nc -l -p 9124 &gt; received.txt &amp;\nsleep 1\nprintf "hello\\n" | busybox nc 127.0.0.1 9124\nsleep 1\ncat received.txt</code></pre>' +
      '<p>The final line prints hello, which is the byte stream that crossed the loopback connection.</p>' +
      '</div>',
    keyTakeaways: [
      "Netcat connects standard input and output to a TCP socket, with no protocol of its own, which makes it a simple test tool.",
      "The BusyBox nc supports listen mode with -l and -p, and a client connects by giving host and port.",
      "Start the listener before the client, and wrap a listener in timeout so it does not stay open.",
      "Netcat sends data in clear text and has no authentication, so use it only for local tests."
    ],
    furtherReading: [
      { title: "Linux man-pages: socket(7)", url: "https://man7.org/linux/man-pages/man7/man-pages.7.html" },
      { title: "Linux man-pages: timeout (GNU coreutils manual)", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "Bash Reference Manual: Redirections", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },
  "ssh-keys-and-config": {
    title: "SSH Keys & ~/.ssh/config",
    intuition: "<p>SSH is the standard way to log in to remote machines and run commands on them securely. Its security rests on key pairs: a private key that stays on your machine and a public key that the server trusts. A configuration file in your home directory gives short names to hosts, so that long commands become a single word. This unit explains the files involved. The lab image has no ssh client, so you will write and check the config file, but you will not connect anywhere.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Keys instead of passwords</h2>' +
      '<p>An SSH key pair has two halves. The private key stays on your computer and must never be shared. The public key is a single line that you place in the authorized keys file of a server. When you connect, the client proves that it holds the private key without sending it, and the server accepts the connection. Passwords can be guessed and reused. A private key is much harder to steal in a useful form, and it can be protected with a passphrase.</p>' +
      '<p>By convention the keys live in the .ssh directory of your home directory. Common names are id_ed25519 for the private key and id_ed25519.pub for the public one. The directory itself must be private, and the private key file must not be readable by other users.</p>' +
      '<h2>Permissions that ssh checks</h2>' +
      '<p>The ssh client refuses to use a private key that other users can read, and it warns when the .ssh directory is too open. The usual modes are 700 for the directory and 600 for private files and the config file. Setting them is a standard step.</p>' +
      '<pre><code class="language-bash">mkdir -p .ssh\nchmod 700 .ssh\nls -ld .ssh</code></pre>' +
      '<p>The listing shows the directory with the owner-only permissions. In the lab the home directory is /workspace, so .ssh here is /workspace/.ssh, which is the same layout you would use on your own machine.</p>' +
      '<h2>The config file</h2>' +
      '<p>The file .ssh/config lets you define a host alias with its real name, user, port, and key. A block begins with a Host line, and the indented lines below it apply to that alias. The first value found for each option wins, which is why general defaults belong at the end, in a block with Host *.</p>' +
      '<pre><code class="language-text">Host devbox\n  HostName 203.0.113.10\n  User deploy\n  Port 22\n  IdentityFile ~/.ssh/id_ed25519\n  IdentitiesOnly yes</code></pre>' +
      '<p>With this block, the command ssh devbox connects to 203.0.113.10 as the user deploy, using only the named key. The address shown is a documentation address reserved for examples, so the block is safe to read and copy.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>Set IdentitiesOnly yes for each host that has its own key. Without it, the client offers every key in your agent, and a server with a limit on failed attempts can disconnect you before it reaches the right one.</p></div>' +
      '<h2>Defaults for every host</h2>' +
      '<p>A block with Host * applies to every alias that did not match an earlier block. It is the right place for settings you want everywhere, such as keepalive intervals. Because the first match wins for each option, a specific block placed after Host * does not override it, so keep the specific blocks first.</p>' +
      '<h2>Copying files is a separate step</h2>' +
      '<p>The next unit covers the programs that copy files over SSH. The config file helps them too, because the alias works in every command that takes a host.</p>' +
      '<h2>Hands-on: write the alias file</h2>' +
      '<p>The lab asks you to create a config file with a host alias, set its permissions, and record the aliases you defined. The check reads the file, so the exact text matters. Practice the layout above, with HostName and IdentityFile lines indented under the Host line.</p>' +
      '</div>',
    keyTakeaways: [
      "SSH uses a key pair: the private key stays on your machine, and the public key is placed in the server's authorized keys.",
      "The ssh client expects private keys and the .ssh directory to be private, with modes such as 600 for files and 700 for the directory.",
      "In .ssh/config, a Host block gives an alias its HostName, User, Port, and IdentityFile, and the first matching value for each option wins.",
      "The lab image has no ssh client, so this unit practices writing and checking the config file only."
    ],
    furtherReading: [
      { title: "Linux man-pages: man-pages(7) index", url: "https://man7.org/linux/man-pages/man7/man-pages.7.html" },
      { title: "Linux man-pages: chmod(1) and file permissions", url: "https://man7.org/linux/man-pages/man7/man-pages.7.html" },
      { title: "GNU Coreutils Manual: chmod", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },
  "copying-over-ssh": {
    title: "Copying Over SSH: scp & rsync",
    intuition: "<p>Copying files to another machine is a stream problem. A copy tool reads bytes on one side and writes them on the other, and ssh is the secure pipe in between. The scp and rsync tools add the file layer. This unit explains how they work and shows the same stream idea with tar, which the lab image can run locally, so you can practice the pattern without a remote server.</p>",
    content: '<div class="lesson-content">' +
      '<h2>scp copies whole files</h2>' +
      '<p>The scp command copies files over an encrypted ssh connection. Its syntax puts a host and a colon in front of a remote path, so the source or destination can be on another machine. It copies everything it is told to copy, every time, which makes it simple and predictable for one-off transfers.</p>' +
      '<pre><code class="language-text">scp report.txt devbox:/home/deploy/reports/</code></pre>' +
      '<p>This command, which is shown as reference text, copies report.txt to the reports directory on the host devbox. The config alias from the previous unit works here as well. The lab image has no scp, so the line is not run.</p>' +
      '<h2>rsync sends only changes</h2>' +
      '<p>The rsync tool compares the source and destination and sends only the differences. It can copy a directory tree and keep permissions, times, and links. The -a flag selects archive mode, which means recursive copy with all metadata preserved, and a trailing slash on the source changes what is copied.</p>' +
      '<pre><code class="language-text">rsync -av ./site/ devbox:/var/www/site/</code></pre>' +
      '<p>A second run of the same command sends almost nothing when the files have not changed. The trailing slash on ./site/ means copy the contents of the directory, not the directory itself. Forgetting the slash is a common source of an extra nested directory on the destination.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>rsync --delete removes files on the destination that are missing from the source. Run it with --dry-run first, and read the list it prints before you let it delete anything.</p></div>' +
      '<h2>The stream pattern with tar</h2>' +
      '<p>A copy over a pipe makes the mechanism visible. The tar tool can write an archive to standard output and read one from standard input. Connecting the two with a pipe copies a tree from one directory to another with no network at all. Over ssh, the same pipe is split across two machines, with ssh carrying the bytes between them.</p>' +
      '<pre><code class="language-bash">mkdir -p dst\ntar -C src -cf - . | tar -C dst -xf -</code></pre>' +
      '<p>The first tar reads the source directory and writes the archive to standard output, named by the dash. The second tar reads the archive from standard input and extracts it into dst. The result is a copy of the tree. The -C option changes directory before each action, so the paths inside the archive stay relative.</p>' +
      '<h2>Choosing a tool</h2>' +
      '<p>Use scp for a single file or a quick copy. Use rsync for repeated copies of a tree, for mirroring, and for large transfers where only changes should move. Use a tar pipe when you want full control of the stream or need a copy that can be inspected in the middle.</p>' +
      '<h2>Checking the result</h2>' +
      '<p>After any copy, compare the two sides. The diff command with the -r flag compares directories recursively and prints nothing when they match. Its exit status is 0 for identical trees and 1 when they differ, which lets a script decide.</p>' +
      '<pre><code class="language-bash">diff -r src dst &amp;&amp; echo identical</code></pre>' +
      '<p>The check prints identical when the two trees match. The lab asks you to copy a small tree with a tar pipe and to record the result of this comparison.</p>' +
      '</div>',
    keyTakeaways: [
      "scp copies whole files over ssh, and rsync -a copies trees and sends only changes when run again.",
      "A trailing slash on the source in rsync copies the contents of the directory, not the directory itself.",
      "A tar pipe, tar -C src -cf - . | tar -C dst -xf -, shows the same stream idea that scp uses over ssh.",
      "diff -r exits 0 when two trees match, which makes it a simple check after a copy."
    ],
    furtherReading: [
      { title: "GNU tar manual", url: "https://www.gnu.org/software/tar/manual/tar.html" },
      { title: "GNU diffutils manual", url: "https://www.gnu.org/software/diffutils/manual/diffutils.html" },
      { title: "GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },
  "packet-filtering-basics": {
    title: "Packet Filtering Basics",
    intuition: "<p>A packet filter decides, for each packet, whether to accept it, drop it, or reject it, based on fields such as the source address, the destination port, and the direction. Firewalls on Linux are built on that idea. The rules are read in order, the first matching rule decides, and a default policy applies when nothing matches. This unit explains the model. The lab image has no firewall tool, so you will practice the logic by writing a small filter script.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Rules, chains, and policy</h2>' +
      '<p>A firewall holds rules in chains. A chain is a list that packets are checked against at one point in their journey, such as traffic coming into the machine or traffic leaving it. Each rule names a condition, such as a destination port, and an action, such as accept or drop. Rules are checked from top to bottom, and the first match decides the packet.</p>' +
      '<p>Every chain also has a default policy, which applies when no rule matches. A policy of drop with explicit accept rules for the services you want is an allowlist, which is the safer default. A policy of accept with explicit drop rules is a blocklist, which is easier to start with and easier to get wrong.</p>' +
      '<h2>An allowlist in plain terms</h2>' +
      '<p>An allowlist states which traffic is permitted and denies everything else. For a server that serves web and secure shell traffic, the list is short: port 443 for HTTPS and port 22 for ssh. Everything else is dropped by default, so a service that you forgot about is not reachable.</p>' +
      '<table><thead><tr><th>Rule</th><th>Meaning</th></tr></thead><tbody>' +
      '<tr><td>accept tcp port 22</td><td>Allow ssh connections in</td></tr>' +
      '<tr><td>accept tcp port 443</td><td>Allow HTTPS connections in</td></tr>' +
      '<tr><td>policy drop</td><td>Drop every other packet that reaches the end of the chain</td></tr>' +
      '</tbody></table>' +
      '<h2>Reading order matters</h2>' +
      '<p>A rule that drops traffic from one address placed above a rule that accepts everything from a network will drop that address first. The position of each rule is part of its meaning. When a filter misbehaves, read the rules in order and find the first one that matches the packet in question, because that is the one that acted.</p>' +
      '<h2>Stateful filtering</h2>' +
      '<p>Modern firewalls track connections. A rule can accept replies to connections that the machine started, which means outgoing requests get their answers without an explicit rule for each reply. Stateful tracking is the reason a typical home firewall lets you browse while blocking unsolicited incoming traffic.</p>' +
      '<h2>The tools on Linux</h2>' +
      '<p>On Linux, rules are installed with nftables or the older iptables command, both of which need root privileges to change anything. Reading rules also needs privileges on most systems. The lab image has neither tool, so this unit uses a shell script to model an allowlist and to show the first-match behavior.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>Firewall rules change what the kernel accepts. A mistake can lock you out of a remote machine, so test rules on a console or in a virtual machine first.</p></div>' +
      '<h2>Hands-on: model the allowlist</h2>' +
      '<p>The lab asks you to write a script that returns ACCEPT for ports 22 and 443 and DROP for everything else, then to run it over several ports and save the results. The case statement is the same first-match logic that a firewall chain uses.</p>' +
      '<pre><code class="language-bash">for p in 22 80 443; do case $p in 22|443) echo "$p ACCEPT";; *) echo "$p DROP";; esac; done</code></pre>' +
      '<p>The output lists 22 ACCEPT, 80 DROP, and 443 ACCEPT, in the order of the loop.</p>' +
      '</div>',
    keyTakeaways: [
      "A packet filter checks rules in order, the first match decides the packet, and the chain policy applies when nothing matches.",
      "An allowlist with a drop policy and explicit accept rules is safer than a blocklist, because services you forget about stay closed.",
      "Stateful tracking lets replies to outgoing connections through without a separate rule for each reply.",
      "Changing firewall rules needs root on Linux, and a wrong rule can lock out a remote machine, so test rules first."
    ],
    furtherReading: [
      { title: "GNU Bash Reference Manual", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Linux kernel documentation: netfilter", url: "https://docs.kernel.org/networking/index.html" },
      { title: "POSIX case construct", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" }
    ]
  },
  "case-the-socket-api-on-loopback": {
    title: "System Deep-Dive: The Socket API on Loopback",
    intuition: "<p>Every network tool in this module sits on top of a small set of kernel calls: socket, bind, listen, accept, connect, send, and recv. The loopback interface lets you watch that sequence without any real network, and a bash /dev/tcp connection performs the same calls that a server and client perform. Tracing one exchange shows where the kernel does the work and where your program only asks for it.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The server side of the sequence</h2>' +
      '<p>A listening server makes a socket, binds it to a local address and port, and calls listen to mark it as ready for connections. Each call to accept takes one completed connection from the queue and returns a new socket for that client. The listening socket stays in place, so the server can accept the next client at once. Binding to a port below 1024 requires privileges, which is why ordinary programs use high ports.</p>' +
      '<h2>The client side of the sequence</h2>' +
      '<p>A client makes a socket and calls connect with the server address. The kernel carries out the TCP handshake, a three-way exchange of packets, before connect returns successfully. If nothing listens, the kernel answers with a reset, and connect fails with connection refused. That refused error is the signal that reached the port but found no listener.</p>' +
      '<h2>Watching the calls with strace</h2>' +
      '<p>The strace tool records the system calls a process makes, as the first module showed. Tracing a short bash connection reveals the socket calls, even though bash hides them behind a redirection.</p>' +
      '<pre><code class="language-bash">strace -e trace=socket,connect bash -c \'exec 3&lt;&gt;/dev/tcp/127.0.0.1/9999\' 2&gt;&amp;1 | tail -3</code></pre>' +
      '<p>The output shows a socket call that creates the descriptor and a connect call to 127.0.0.1 on port 9999, which fails with ECONNREFUSED when nothing listens. The exact text varies by version, but the connect call is the one that matters. The strace tool writes to standard error, so the redirection merges it with the output.</p>' +
      '<h2>Loopback as a test bed</h2>' +
      '<p>Because the traffic never leaves the machine, loopback is ideal for testing. You can start a listener, connect to it, and read the bytes, all within one terminal. The unit on raw TCP showed the pattern with BusyBox nc, and the same test works with any program that listens. Do not rely on the address 127.0.0.1 being the only way to reach a service, because a server bound to 0.0.0.0 accepts connections on every local address.</p>' +
      '<h2>Bind address matters</h2>' +
      '<p>A server that binds to 127.0.0.1 accepts connections only from the same machine. A server bound to 0.0.0.0 accepts them from every interface. The difference is the most common reason a service is reachable from the network when the author meant it to be local. When you read a listening socket, look at the local address first.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>A service that listens on 0.0.0.0 is exposed to every network the machine is attached to. Bind to 127.0.0.1 for local-only tools unless you have a reason to expose them.</p></div>' +
      '<h2>Hands-on: trace a refused connection</h2>' +
      '<p>Run the strace command from this unit and read the connect line. Then think about what would change if a listener were running on port 9999. The lab asks you to write the result of a refused connection into a file, which is a practical way to record the behavior.</p>' +
      '<pre><code class="language-bash">bash -c \'exec 3&lt;&gt;/dev/tcp/127.0.0.1/9999\' 2&gt;/dev/null; echo "status=$?"</code></pre>' +
      '<p>The output is status=1 when nothing listens. A status of 0 would mean the handshake completed, which is what a live server would produce.</p>' +
      '</div>',
    keyTakeaways: [
      "A server calls socket, bind, listen, and accept, and each accepted client gets a new socket while the listening socket stays open.",
      "A client's connect call performs the TCP handshake in the kernel, and a refused connection means nothing listens on that port.",
      "strace -e trace=socket,connect shows the socket calls behind a bash /dev/tcp connection.",
      "The bind address decides who can connect: 127.0.0.1 is local only, and 0.0.0.0 accepts connections from every interface."
    ],
    furtherReading: [
      { title: "Linux man-pages: socket(7)", url: "https://man7.org/linux/man-pages/man7/man-pages.7.html" },
      { title: "Linux man-pages: strace(1)", url: "https://man7.org/linux/man-pages/man1/strace.1.html" },
      { title: "Linux man-pages: syscalls(2)", url: "https://man7.org/linux/man-pages/man2/syscalls.2.html" }
    ]
  },
  "build-port-health-checker": {
    title: "Build: A Port Health Checker",
    intuition: "<p>This build combines the networking units into a tool you can run in deployment scripts. The checker takes one or more port numbers on the local machine, tests each with a connection that has a timeout, prints open or closed for each, and exits non-zero when any port is closed. The result is a small health probe, which is the same idea that monitoring systems use at much larger scale.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The specification</h2>' +
      '<p>The script is named portcheck.sh and takes one or more port numbers as arguments. For each port, it tries to connect to 127.0.0.1 on that port and waits at most one second. It prints a line with the port number and the word open or closed. It exits with status 0 when every port is open and with status 1 when any port is closed. A missing argument prints a usage message and exits with status 2.</p>' +
      '<h2>Design decisions</h2>' +
      '<p>The connection test uses the /dev/tcp path, which needs no extra program and works in bash. The timeout command limits the wait, because a connect to a filtered address can hang for a long time, and a probe that hangs is worse than one that fails. The result is recorded per port, so one script run reports every port instead of stopping at the first closed one.</p>' +
      '<h2>The reference solution</h2>' +
      '<p>The solution below follows the specification. Read it against the spec, one rule at a time.</p>' +
      '<pre><code class="language-bash">#!/usr/bin/env bash\n# Usage: portcheck.sh PORT...\n# Prints "PORT open" or "PORT closed" for each port on 127.0.0.1.\nset -u\nif [ "$#" -eq 0 ]; then\n  echo "usage: portcheck.sh PORT..." &gt;&amp;2\n  exit 2\nfi\nstatus=0\nfor port in "$@"; do\n  if timeout 1 bash -c "exec 3&lt;&gt;/dev/tcp/127.0.0.1/$port" 2&gt;/dev/null; then\n    echo "$port open"\n  else\n    echo "$port closed"\n    status=1\n  fi\ndone\nexit "$status"</code></pre>' +
      '<p>The usage check comes first, so the loop never runs with no ports. The loop tests every argument and records a failure in status instead of exiting, which is what makes the script report all ports. The timeout command wraps a bash process that makes the connection, and its status is 0 only when the connection succeeds.</p>' +
      '<h2>Why the test runs in a child bash</h2>' +
      '<p>The timeout command runs its argument as a program, so the connection is made in a child bash. That child exits when the redirection finishes, which closes the descriptor. If the connection hangs, timeout kills the child and reports a failure, which the if statement treats as closed.</p>' +
      '<h2>Testing the checker</h2>' +
      '<p>Test the checker against a port that is open and one that is closed. To make a port open for a test, start a short-lived listener under timeout, as the raw TCP unit showed. The lab does exactly this, so the result does not depend on any service that happens to run on the machine.</p>' +
      '<h2>Extensions to try</h2>' +
      '<p>Add an option that reads ports from a file, one per line, or print the result as a single line for a log. Each change is small and reuses one of the patterns from this module. Test each one against an open port and a closed port.</p>' +
      '</div>',
    keyTakeaways: [
      "The checker tests each port with /dev/tcp inside a timeout, so a hanging connect cannot stall the probe.",
      "Recording a failure per port, instead of exiting at the first closed port, reports every result in one run.",
      "A usage check that exits with status 2 separates a bad invocation from a closed port, which exits with status 1.",
      "Test the probe with a listener that you start for the test, so the result does not depend on other services."
    ],
    furtherReading: [
      { title: "GNU Coreutils Manual: timeout", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "Bash Reference Manual: Redirections (/dev/tcp)", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Linux man-pages: socket(7)", url: "https://man7.org/linux/man-pages/man7/man-pages.7.html" }
    ]
  }
});
